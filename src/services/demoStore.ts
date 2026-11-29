import { Timestamp } from 'firebase/firestore';
import { DEMO_BOOKS, DEMO_COPY_TEMPLATES } from '../data/sampleData';
import type {
  AppUser,
  AuditAction,
  AuditLog,
  Book,
  BookCopy,
  CopyStatus,
  LibraryStats,
  Loan,
  Reservation,
  ReservationStatus,
  Review,
} from '../types';
import type { BookCopyFormData, BookFormData, ReviewFormData } from '../schemas';

const STORAGE_KEY = 'nextgen_library_demo_v1';

interface DemoUserRecord extends AppUser {
  password: string;
}

interface DemoState {
  users: DemoUserRecord[];
  currentUserId: string | null;
  books: Book[];
  copies: BookCopy[];
  reservations: Reservation[];
  loans: Loan[];
  reviews: Review[];
  auditLogs: AuditLog[];
}

type AuthListener = (user: AppUser | null) => void;
const authListeners = new Set<AuthListener>();

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function serialize(value: unknown): string {
  return JSON.stringify(value, (_key, val) => {
    if (val instanceof Timestamp) {
      return { __ts: val.toMillis() };
    }
    return val;
  });
}

function deserialize<T>(raw: string): T {
  return JSON.parse(raw, (_key, val) => {
    if (val && typeof val === 'object' && '__ts' in val && typeof (val as { __ts: unknown }).__ts === 'number') {
      return Timestamp.fromMillis((val as { __ts: number }).__ts);
    }
    return val;
  }) as T;
}

function createSeedState(): DemoState {
  const now = Timestamp.now();
  const pastDays = (days: number) => Timestamp.fromMillis(Date.now() - days * 86400000);
  const futureDays = (days: number) => Timestamp.fromMillis(Date.now() + days * 86400000);

  const users: DemoUserRecord[] = [
    {
      uid: 'demo-student-1',
      displayName: 'Alex Rivera',
      email: 'student@college.edu',
      password: 'student123',
      role: 'student',
      studentId: 'STU-20261',
      createdAt: pastDays(30),
    },
    {
      uid: 'demo-admin-1',
      displayName: 'Dr. Maya Lin',
      email: 'admin@college.edu',
      password: 'admin123',
      role: 'librarian',
      createdAt: pastDays(60),
    },
  ];

  const books: Book[] = DEMO_BOOKS.map((b, i) => ({
    ...b,
    id: `demo-book-${i + 1}`,
    createdAt: pastDays(20 - i),
    updatedAt: pastDays(5),
  }));

  const copies: BookCopy[] = DEMO_COPY_TEMPLATES.map((tpl, idx) => {
    const book = books[idx % books.length];
    return {
      ...tpl,
      id: `demo-copy-${idx + 1}`,
      bookId: book.id,
      createdAt: pastDays(15),
      updatedAt: pastDays(2),
    };
  });

  // Ensure every demo book has at least one copy
  books.forEach((book, idx) => {
    const existing = copies.filter((c) => c.bookId === book.id);
    if (existing.length === 0) {
      copies.push({
        id: `demo-copy-extra-${idx + 1}`,
        bookId: book.id,
        accessionNumber: `LIB-${1100 + idx}`,
        rackId: `R-0${(idx % 4) + 1}`,
        rowNumber: '01',
        shelfId: `S-0${(idx % 5) + 1}`,
        status: 'available',
        condition: 'Good',
        createdAt: pastDays(10),
        updatedAt: pastDays(1),
      });
    }
  });

  // Sync aggregate counts on books
  for (const book of books) {
    const bookCopies = copies.filter((c) => c.bookId === book.id);
    book.totalCopies = bookCopies.length;
    book.availableCopies = bookCopies.filter((c) => c.status === 'available').length;
  }

  const borrowedCopy = copies.find((c) => c.status === 'borrowed') ?? copies[1];
  const borrowedBook = books.find((b) => b.id === borrowedCopy.bookId) ?? books[0];

  const loans: Loan[] = [
    {
      id: 'demo-loan-1',
      studentId: 'demo-student-1',
      studentName: 'Alex Rivera',
      studentEmail: 'student@college.edu',
      copyId: borrowedCopy.id,
      bookId: borrowedBook.id,
      bookTitle: borrowedBook.title,
      accessionNumber: borrowedCopy.accessionNumber,
      issuedBy: 'demo-admin-1',
      issuedAt: pastDays(4),
      dueAt: futureDays(10),
      status: 'active',
    },
  ];
  borrowedCopy.currentLoanId = loans[0].id;

  const reservations: Reservation[] = [
    {
      id: 'demo-res-1',
      studentId: 'demo-student-1',
      studentName: 'Alex Rivera',
      studentEmail: 'student@college.edu',
      bookId: books[4].id,
      bookTitle: books[4].title,
      status: 'pending',
      notes: 'Need for next week lab prep',
      createdAt: pastDays(1),
      updatedAt: pastDays(1),
    },
  ];

  const reviews: Review[] = [
    {
      id: 'demo-rev-1',
      bookId: books[0].id,
      studentId: 'demo-student-1',
      studentName: 'Alex Rivera',
      rating: 5,
      comment: 'Crystal clear explanations of dynamic programming and graph algorithms.',
      createdAt: pastDays(3),
      updatedAt: pastDays(3),
    },
  ];
  books[0].reviewCount = 1;

  const auditLogs: AuditLog[] = [
    {
      id: 'demo-audit-1',
      actorId: 'demo-admin-1',
      actorName: 'Dr. Maya Lin',
      action: 'loan.issued',
      targetType: 'loan',
      targetId: loans[0].id,
      details: { bookTitle: borrowedBook.title, accessionNumber: borrowedCopy.accessionNumber },
      timestamp: pastDays(4),
    },
    {
      id: 'demo-audit-2',
      actorId: 'demo-student-1',
      actorName: 'Alex Rivera',
      action: 'reservation.created',
      targetType: 'reservation',
      targetId: reservations[0].id,
      details: { bookTitle: books[4].title },
      timestamp: now,
    },
  ];

  return {
    users,
    currentUserId: null,
    books,
    copies,
    reservations,
    loans,
    reviews,
    auditLogs,
  };
}

let memoryState: DemoState | null = null;

function loadState(): DemoState {
  if (memoryState) return memoryState;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        memoryState = deserialize<DemoState>(raw);
        return memoryState;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  memoryState = createSeedState();
  saveState(memoryState);
  return memoryState;
}

function saveState(state: DemoState): void {
  memoryState = state;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, serialize(state));
    }
  } catch {
    // Ignore storage write errors
  }
}

function toPublicUser(u: DemoUserRecord): AppUser {
  const { password: _pw, ...rest } = u;
  return rest;
}

function notifyAuth() {
  const user = demoStore.getCurrentUser();
  authListeners.forEach((cb) => cb(user));
}

export const demoStore = {
  // ─── Auth ────────────────────────────────────────────────────
  onAuthChange(cb: AuthListener): () => void {
    authListeners.add(cb);
    cb(this.getCurrentUser());
    return () => {
      authListeners.delete(cb);
    };
  },

  getCurrentUser(): AppUser | null {
    const state = loadState();
    if (!state.currentUserId) return null;
    const found = state.users.find((u) => u.uid === state.currentUserId);
    return found ? toPublicUser(found) : null;
  },

  getStudents(): AppUser[] {
    return loadState().users.filter((u) => u.role === 'student').map(toPublicUser);
  },

  login(email: string, password: string): AppUser {
    const state = loadState();
    const user = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password) {
      throw new Error('Firebase: Error (auth/invalid-credential).');
    }
    state.currentUserId = user.uid;
    saveState(state);
    notifyAuth();
    return toPublicUser(user);
  },

  register(data: { displayName: string; email: string; studentId?: string; password: string }): AppUser {
    const state = loadState();
    const exists = state.users.some((u) => u.email.toLowerCase() === data.email.trim().toLowerCase());
    if (exists) {
      throw new Error('Firebase: Error (auth/email-already-in-use).');
    }
    const now = Timestamp.now();
    const newUser: DemoUserRecord = {
      uid: makeId('demo-user'),
      displayName: data.displayName.trim(),
      email: data.email.trim(),
      password: data.password,
      studentId: data.studentId ?? '',
      role: 'student',
      createdAt: now,
    };
    state.users.push(newUser);
    state.currentUserId = newUser.uid;
    saveState(state);
    notifyAuth();
    return toPublicUser(newUser);
  },

  logout(): void {
    const state = loadState();
    state.currentUserId = null;
    saveState(state);
    notifyAuth();
  },

  // ─── Books ───────────────────────────────────────────────────
  getBookById(id: string): Book | null {
    return loadState().books.find((b) => b.id === id) ?? null;
  },

  getBooks(includeArchived = false): Book[] {
    return loadState()
      .books.filter((b) => includeArchived || !b.isArchived)
      .sort((a, b) => a.title.localeCompare(b.title));
  },

  createBook(data: BookFormData): string {
    const state = loadState();
    const now = Timestamp.now();
    const id = makeId('demo-book');
    const book: Book = {
      id,
      title: data.title.trim(),
      normalizedTitle: data.title.trim().toLowerCase(),
      authors: data.authors.split(',').map((a) => a.trim()).filter(Boolean),
      isbn: data.isbn.trim(),
      category: data.category,
      edition: data.edition ?? '',
      publisher: data.publisher ?? '',
      publishYear: data.publishYear,
      description: data.description ?? '',
      keywords: data.keywords
        ? data.keywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean)
        : [],
      language: data.language ?? 'English',
      pageCount: data.pageCount,
      coverColor: '#1e3a8a',
      isArchived: false,
      totalCopies: 0,
      availableCopies: 0,
      averageRating: 0,
      reviewCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    state.books.push(book);
    saveState(state);
    return id;
  },

  updateBook(id: string, data: Partial<BookFormData>): void {
    const state = loadState();
    const book = state.books.find((b) => b.id === id);
    if (!book) return;
    if (data.title !== undefined) {
      book.title = data.title.trim();
      book.normalizedTitle = data.title.trim().toLowerCase();
    }
    if (data.authors !== undefined) {
      book.authors = data.authors.split(',').map((a) => a.trim()).filter(Boolean);
    }
    if (data.keywords !== undefined) {
      book.keywords = data.keywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean);
    }
    if (data.isbn !== undefined) book.isbn = data.isbn;
    if (data.category !== undefined) book.category = data.category;
    if (data.edition !== undefined) book.edition = data.edition;
    if (data.publisher !== undefined) book.publisher = data.publisher;
    if (data.publishYear !== undefined) book.publishYear = data.publishYear;
    if (data.description !== undefined) book.description = data.description;
    if (data.language !== undefined) book.language = data.language;
    if (data.pageCount !== undefined) book.pageCount = data.pageCount;
    book.updatedAt = Timestamp.now();
    saveState(state);
  },

  setBookArchived(id: string, archived: boolean): void {
    const state = loadState();
    const book = state.books.find((b) => b.id === id);
    if (!book) return;
    book.isArchived = archived;
    book.updatedAt = Timestamp.now();
    saveState(state);
  },

  deleteBook(id: string): void {
    const state = loadState();
    state.books = state.books.filter((b) => b.id !== id);
    saveState(state);
  },

  updateBookCounts(id: string, totalCopies: number, availableCopies: number): void {
    const state = loadState();
    const book = state.books.find((b) => b.id === id);
    if (!book) return;
    book.totalCopies = totalCopies;
    book.availableCopies = availableCopies;
    book.updatedAt = Timestamp.now();
    saveState(state);
  },

  updateBookRating(id: string, averageRating: number, reviewCount: number): void {
    const state = loadState();
    const book = state.books.find((b) => b.id === id);
    if (!book) return;
    book.averageRating = averageRating;
    book.reviewCount = reviewCount;
    book.updatedAt = Timestamp.now();
    saveState(state);
  },

  // ─── Copies ──────────────────────────────────────────────────
  getCopyById(id: string): BookCopy | null {
    return loadState().copies.find((c) => c.id === id) ?? null;
  },

  getCopiesByBook(bookId: string): BookCopy[] {
    return loadState()
      .copies.filter((c) => c.bookId === bookId)
      .sort((a, b) => a.accessionNumber.localeCompare(b.accessionNumber));
  },

  getCopiesByStatus(status: CopyStatus): BookCopy[] {
    return loadState()
      .copies.filter((c) => c.status === status)
      .sort((a, b) => a.accessionNumber.localeCompare(b.accessionNumber));
  },

  getCopyByAccession(accessionNumber: string): BookCopy | null {
    return (
      loadState().copies.find(
        (c) => c.accessionNumber.toUpperCase() === accessionNumber.toUpperCase()
      ) ?? null
    );
  },

  getAllCopies(): BookCopy[] {
    return [...loadState().copies].sort((a, b) =>
      a.accessionNumber.localeCompare(b.accessionNumber)
    );
  },

  createCopy(data: BookCopyFormData): string {
    const state = loadState();
    const acc = data.accessionNumber.toUpperCase();
    if (state.copies.some((c) => c.accessionNumber.toUpperCase() === acc)) {
      throw new Error(`Accession number ${data.accessionNumber} already exists.`);
    }
    const now = Timestamp.now();
    const id = makeId('demo-copy');
    const copy: BookCopy = {
      id,
      bookId: data.bookId,
      accessionNumber: acc,
      rackId: data.rackId.toUpperCase(),
      rowNumber: data.rowNumber,
      shelfId: data.shelfId.toUpperCase(),
      status: data.status,
      condition: data.condition ?? '',
      notes: data.notes ?? '',
      createdAt: now,
      updatedAt: now,
    };
    state.copies.push(copy);
    saveState(state);
    return id;
  },

  updateCopy(id: string, data: Partial<BookCopyFormData>): void {
    const state = loadState();
    const copy = state.copies.find((c) => c.id === id);
    if (!copy) return;
    if (data.accessionNumber !== undefined) copy.accessionNumber = data.accessionNumber.toUpperCase();
    if (data.rackId !== undefined) copy.rackId = data.rackId.toUpperCase();
    if (data.rowNumber !== undefined) copy.rowNumber = data.rowNumber;
    if (data.shelfId !== undefined) copy.shelfId = data.shelfId.toUpperCase();
    if (data.status !== undefined) copy.status = data.status;
    if (data.condition !== undefined) copy.condition = data.condition;
    if (data.notes !== undefined) copy.notes = data.notes;
    copy.updatedAt = Timestamp.now();
    saveState(state);
  },

  updateCopyStatus(id: string, status: CopyStatus, currentLoanId?: string | null): void {
    const state = loadState();
    const copy = state.copies.find((c) => c.id === id);
    if (!copy) return;
    copy.status = status;
    copy.currentLoanId = currentLoanId ?? undefined;
    copy.updatedAt = Timestamp.now();
    saveState(state);
  },

  deleteCopy(id: string): void {
    const state = loadState();
    state.copies = state.copies.filter((c) => c.id !== id);
    saveState(state);
  },

  // ─── Loans ───────────────────────────────────────────────────
  getLoanById(id: string): Loan | null {
    return loadState().loans.find((l) => l.id === id) ?? null;
  },

  getLoansByStudent(studentId: string): Loan[] {
    return loadState()
      .loans.filter((l) => l.studentId === studentId)
      .sort((a, b) => b.issuedAt.toMillis() - a.issuedAt.toMillis());
  },

  getActiveLoansByStudent(studentId: string): Loan[] {
    return this.getLoansByStudent(studentId).filter(
      (l) => l.status === 'active' || l.status === 'overdue'
    );
  },

  getActiveLoanByCopy(copyId: string): Loan | null {
    return (
      loadState().loans.find(
        (l) => l.copyId === copyId && (l.status === 'active' || l.status === 'overdue')
      ) ?? null
    );
  },

  getAllActiveLoans(): Loan[] {
    return loadState()
      .loans.filter((l) => l.status === 'active' || l.status === 'overdue')
      .sort((a, b) => a.dueAt.toMillis() - b.dueAt.toMillis());
  },

  getAllLoans(): Loan[] {
    return [...loadState().loans].sort(
      (a, b) => b.issuedAt.toMillis() - a.issuedAt.toMillis()
    );
  },

  issueLoan(params: {
    copyId: string;
    bookId: string;
    studentId: string;
    studentName: string;
    studentEmail: string;
    bookTitle: string;
    accessionNumber: string;
    issuedBy: string;
    dueDays?: number;
    reservationId?: string;
  }): string {
    const state = loadState();
    const copy = state.copies.find((c) => c.id === params.copyId);
    if (!copy) throw new Error('Copy not found.');
    if (copy.status !== 'available' && copy.status !== 'reserved') {
      throw new Error(`Copy ${params.accessionNumber} is currently ${copy.status}. Cannot issue.`);
    }
    const book = state.books.find((b) => b.id === params.bookId);
    if (!book) throw new Error('Book not found.');

    const dueDays = params.dueDays ?? 14;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + dueDays);
    const now = Timestamp.now();

    const loanId = makeId('demo-loan');
    const loan: Loan = {
      id: loanId,
      studentId: params.studentId,
      studentName: params.studentName,
      studentEmail: params.studentEmail,
      copyId: params.copyId,
      bookId: params.bookId,
      bookTitle: params.bookTitle,
      accessionNumber: params.accessionNumber,
      issuedBy: params.issuedBy,
      issuedAt: now,
      dueAt: Timestamp.fromDate(dueDate),
      status: 'active',
      reservationId: params.reservationId,
    };

    state.loans.unshift(loan);
    copy.status = 'borrowed';
    copy.currentLoanId = loanId;
    copy.updatedAt = now;
    book.availableCopies = Math.max(0, book.availableCopies - 1);
    book.updatedAt = now;

    this.appendAudit(state, {
      actorId: params.issuedBy,
      actorName: params.issuedBy,
      action: 'loan.issued',
      targetType: 'loan',
      targetId: loanId,
      details: { copyId: params.copyId, studentId: params.studentId, bookTitle: params.bookTitle },
    });

    saveState(state);
    return loanId;
  },

  returnLoan(params: { loanId: string; returnedBy: string }): void {
    const state = loadState();
    const loan = state.loans.find((l) => l.id === params.loanId);
    if (!loan) throw new Error('Loan not found.');
    if (loan.status === 'returned') throw new Error('This loan has already been returned.');

    const now = Timestamp.now();
    loan.status = 'returned';
    loan.returnedAt = now;
    loan.returnedBy = params.returnedBy;

    const copy = state.copies.find((c) => c.id === loan.copyId);
    if (copy) {
      copy.status = 'available';
      copy.currentLoanId = undefined;
      copy.updatedAt = now;
    }

    const book = state.books.find((b) => b.id === loan.bookId);
    if (book) {
      book.availableCopies += 1;
      book.updatedAt = now;
    }

    this.appendAudit(state, {
      actorId: params.returnedBy,
      actorName: params.returnedBy,
      action: 'loan.returned',
      targetType: 'loan',
      targetId: params.loanId,
    });

    saveState(state);
  },

  updateOverdueStatuses(): number {
    const state = loadState();
    const nowMs = Date.now();
    let count = 0;
    for (const loan of state.loans) {
      if (loan.status === 'active' && loan.dueAt.toMillis() < nowMs) {
        loan.status = 'overdue';
        count++;
      }
    }
    if (count > 0) saveState(state);
    return count;
  },

  // ─── Reservations ────────────────────────────────────────────
  getReservationById(id: string): Reservation | null {
    return loadState().reservations.find((r) => r.id === id) ?? null;
  },

  getReservationsByStudent(studentId: string): Reservation[] {
    return loadState()
      .reservations.filter((r) => r.studentId === studentId)
      .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
  },

  getActiveReservationByStudentAndBook(studentId: string, bookId: string): Reservation | null {
    return (
      loadState().reservations.find(
        (r) =>
          r.studentId === studentId &&
          r.bookId === bookId &&
          (r.status === 'pending' || r.status === 'approved')
      ) ?? null
    );
  },

  getPendingReservations(): Reservation[] {
    return loadState()
      .reservations.filter((r) => r.status === 'pending')
      .sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis());
  },

  getAllReservations(): Reservation[] {
    return [...loadState().reservations].sort(
      (a, b) => b.createdAt.toMillis() - a.createdAt.toMillis()
    );
  },

  createReservation(params: {
    studentId: string;
    studentName: string;
    studentEmail: string;
    bookId: string;
    bookTitle: string;
    notes?: string;
  }): string {
    const state = loadState();
    const existing = this.getActiveReservationByStudentAndBook(params.studentId, params.bookId);
    if (existing) {
      throw new Error('You already have an active reservation for this book.');
    }
    const now = Timestamp.now();
    const id = makeId('demo-res');
    const reservation: Reservation = {
      id,
      studentId: params.studentId,
      studentName: params.studentName,
      studentEmail: params.studentEmail,
      bookId: params.bookId,
      bookTitle: params.bookTitle,
      status: 'pending',
      notes: params.notes ?? '',
      createdAt: now,
      updatedAt: now,
    };
    state.reservations.unshift(reservation);

    this.appendAudit(state, {
      actorId: params.studentId,
      actorName: params.studentName,
      action: 'reservation.created',
      targetType: 'reservation',
      targetId: id,
      details: { bookId: params.bookId, bookTitle: params.bookTitle },
    });

    saveState(state);
    return id;
  },

  updateReservationStatus(id: string, status: ReservationStatus, processedBy: string): void {
    const state = loadState();
    const res = state.reservations.find((r) => r.id === id);
    if (!res) return;
    res.status = status;
    res.processedBy = processedBy;
    res.updatedAt = Timestamp.now();

    const actionMap: Record<ReservationStatus, AuditAction> = {
      approved: 'reservation.approved',
      cancelled: 'reservation.cancelled',
      fulfilled: 'reservation.fulfilled',
      pending: 'reservation.created',
      expired: 'reservation.cancelled',
    };

    this.appendAudit(state, {
      actorId: processedBy,
      actorName: processedBy,
      action: actionMap[status],
      targetType: 'reservation',
      targetId: id,
    });

    saveState(state);
  },

  // ─── Reviews ─────────────────────────────────────────────────
  getReviewsByBook(bookId: string): Review[] {
    return loadState()
      .reviews.filter((r) => r.bookId === bookId)
      .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
  },

  getReviewsByStudent(studentId: string): Review[] {
    return loadState()
      .reviews.filter((r) => r.studentId === studentId)
      .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
  },

  getStudentReviewForBook(studentId: string, bookId: string): Review | null {
    return (
      loadState().reviews.find((r) => r.studentId === studentId && r.bookId === bookId) ?? null
    );
  },

  createReview(params: {
    bookId: string;
    studentId: string;
    studentName: string;
    data: ReviewFormData;
  }): string {
    const state = loadState();
    const existing = state.reviews.find(
      (r) => r.studentId === params.studentId && r.bookId === params.bookId
    );
    if (existing) throw new Error('You have already reviewed this book.');

    const book = state.books.find((b) => b.id === params.bookId);
    if (!book) throw new Error('Book not found.');

    const now = Timestamp.now();
    const id = makeId('demo-rev');
    state.reviews.unshift({
      id,
      bookId: params.bookId,
      studentId: params.studentId,
      studentName: params.studentName,
      rating: params.data.rating,
      comment: params.data.comment,
      createdAt: now,
      updatedAt: now,
    });

    const newCount = book.reviewCount + 1;
    const newAvg = (book.averageRating * book.reviewCount + params.data.rating) / newCount;
    book.reviewCount = newCount;
    book.averageRating = Math.round(newAvg * 10) / 10;
    book.updatedAt = now;

    saveState(state);
    return id;
  },

  updateReview(params: {
    reviewId: string;
    bookId: string;
    studentId: string;
    data: ReviewFormData;
  }): void {
    const state = loadState();
    const review = state.reviews.find((r) => r.id === params.reviewId);
    if (!review) throw new Error('Review not found.');
    if (review.studentId !== params.studentId) throw new Error('Not authorized to edit this review.');

    const oldRating = review.rating;
    const now = Timestamp.now();
    review.rating = params.data.rating;
    review.comment = params.data.comment;
    review.updatedAt = now;

    const book = state.books.find((b) => b.id === params.bookId);
    if (book) {
      const count = Math.max(1, book.reviewCount);
      const newAvg = (book.averageRating * count - oldRating + params.data.rating) / count;
      book.averageRating = Math.round(newAvg * 10) / 10;
      book.updatedAt = now;
    }

    saveState(state);
  },

  deleteReview(params: {
    reviewId: string;
    bookId: string;
    studentId: string;
    isAdmin?: boolean;
  }): void {
    const state = loadState();
    const review = state.reviews.find((r) => r.id === params.reviewId);
    if (!review) throw new Error('Review not found.');
    if (!params.isAdmin && review.studentId !== params.studentId) {
      throw new Error('Not authorized to delete this review.');
    }

    const oldRating = review.rating;
    state.reviews = state.reviews.filter((r) => r.id !== params.reviewId);

    const book = state.books.find((b) => b.id === params.bookId);
    if (book) {
      const count = Math.max(0, book.reviewCount - 1);
      const newAvg = count > 0 ? (book.averageRating * book.reviewCount - oldRating) / count : 0;
      book.reviewCount = count;
      book.averageRating = Math.round(newAvg * 10) / 10;
      book.updatedAt = Timestamp.now();
    }

    saveState(state);
  },

  // ─── Audit & Stats ───────────────────────────────────────────
  appendAudit(
    state: DemoState,
    params: {
      actorId: string;
      actorName: string;
      action: AuditAction;
      targetType: string;
      targetId: string;
      details?: Record<string, unknown>;
    }
  ): void {
    state.auditLogs.unshift({
      id: makeId('demo-audit'),
      actorId: params.actorId,
      actorName: params.actorName,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      details: params.details ?? {},
      timestamp: Timestamp.now(),
    });
  },

  logAudit(params: {
    actorId: string;
    actorName: string;
    action: AuditAction;
    targetType: string;
    targetId: string;
    details?: Record<string, unknown>;
  }): void {
    const state = loadState();
    this.appendAudit(state, params);
    saveState(state);
  },

  getRecentAudits(count = 50): AuditLog[] {
    return loadState().auditLogs.slice(0, count);
  },

  getStats(): LibraryStats {
    const state = loadState();
    const now = Date.now();
    const activeLoans = state.loans.filter(
      (l) => l.status === 'active' || l.status === 'overdue'
    );
    return {
      totalTitles: state.books.filter((b) => !b.isArchived).length,
      totalCopies: state.copies.length,
      availableCopies: state.copies.filter((c) => c.status === 'available').length,
      borrowedCopies: state.copies.filter((c) => c.status === 'borrowed').length,
      pendingReservations: state.reservations.filter((r) => r.status === 'pending').length,
      activeLoans: activeLoans.length,
      overdueLoans: activeLoans.filter((l) => l.dueAt.toMillis() < now).length,
    };
  },
};
