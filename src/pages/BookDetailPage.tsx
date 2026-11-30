import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  BookOpen, Star, Copy, ArrowLeft, User, Calendar,
  Building, Hash, Tag, Bookmark, ChevronRight, AlertCircle, MapPin, Compass,
} from 'lucide-react';
import { AvailabilityBadge } from '../components/ui/AvailabilityBadge';
import { LocationCard } from '../components/ui/LocationCard';
import { BookCard } from '../components/ui/BookCard';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { bookService } from '../services/bookService';
import { copyService } from '../services/copyService';
import { reviewService } from '../services/reviewService';
import { reservationService } from '../services/reservationService';
import { searchService } from '../services/searchService';
import { useAuth } from '../contexts/AuthContext';
import type { Book, BookCopy, Review } from '../types';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

function StarDisplay({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={star <= Math.round(rating) ? 'fill-[#FFB547] text-[#FFB547]' : 'text-slate-300'}
        />
      ))}
    </div>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="focus-visible:outline-none"
          aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
        >
          <Star
            size={24}
            className={clsx(
              'transition-colors',
              star <= (hover || value) ? 'fill-[#FFB547] text-[#FFB547]' : 'text-slate-300 hover:text-[#FFB547]'
            )}
          />
        </button>
      ))}
    </div>
  );
}

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { firebaseUser, appUser } = useAuth();

  const [book, setBook] = useState<Book | null>(null);
  const [copies, setCopies] = useState<BookCopy[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [reserving, setReserving] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [myReview, setMyReview] = useState<Review | null>(null);
  const [hasActiveReservation, setHasActiveReservation] = useState(false);
  const [activeTab, setActiveTab] = useState<'copies' | 'reviews'>('copies');

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    Promise.all([
      bookService.getById(id),
      copyService.getByBook(id),
      reviewService.getByBook(id),
    ])
      .then(([b, c, r]) => {
        setBook(b);
        setCopies(c);
        setReviews(r);

        if (b) {
          bookService.getAll(false).then((all) => {
            setRelated(searchService.getRelated(b, all, 4));
          });
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!firebaseUser || !id) return;
    reviewService.getStudentReviewForBook(firebaseUser.uid, id).then(setMyReview);
    reservationService.getActiveByStudentAndBook(firebaseUser.uid, id).then((r) => setHasActiveReservation(!!r));
  }, [firebaseUser, id]);

  const handleReserve = async () => {
    if (!firebaseUser || !appUser || !book) return;
    setReserving(true);
    try {
      await reservationService.create({
        studentId: firebaseUser.uid,
        studentName: appUser.displayName,
        studentEmail: appUser.email,
        bookId: book.id,
        bookTitle: book.title,
      });
      setHasActiveReservation(true);
      toast.success('Reservation requested! The librarian will process it shortly.');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to reserve');
    } finally {
      setReserving(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!firebaseUser || !appUser || !book) return;
    if (reviewComment.trim().length < 10) {
      toast.error('Comment must be at least 10 characters');
      return;
    }
    setSubmittingReview(true);
    try {
      const reviewId = await reviewService.create({
        bookId: book.id,
        studentId: firebaseUser.uid,
        studentName: appUser.displayName,
        data: { rating: reviewRating, comment: reviewComment },
      });
      const newReview: Review = {
        id: reviewId,
        bookId: book.id,
        studentId: firebaseUser.uid,
        studentName: appUser.displayName,
        rating: reviewRating,
        comment: reviewComment,
        createdAt: { toDate: () => new Date(), seconds: Date.now() / 1000, nanoseconds: 0 } as unknown as Review['createdAt'],
        updatedAt: { toDate: () => new Date(), seconds: Date.now() / 1000, nanoseconds: 0 } as unknown as Review['updatedAt'],
      };
      setMyReview(newReview);
      setReviews((prev) => [newReview, ...prev]);
      setShowReviewModal(false);
      toast.success('Review submitted!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!myReview || !firebaseUser || !book) return;
    try {
      await reviewService.delete({ reviewId: myReview.id, bookId: book.id, studentId: firebaseUser.uid });
      setMyReview(null);
      setReviews((prev) => prev.filter((r) => r.id !== myReview.id));
      toast.success('Review deleted');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete review');
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <Skeleton className="h-6 w-40 mb-6" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-2xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-52 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="page-container text-center py-24">
        <div className="w-16 h-16 rounded-2xl bg-[#EEF0FF] flex items-center justify-center mx-auto mb-4">
          <AlertCircle size={32} className="text-[#4657E8]" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#171A2E] mb-2">Book not found</h2>
        <p className="text-[#72758C] mb-6">This book may have been removed or archived.</p>
        <Link to="/search" className="btn-primary">Browse Books</Link>
      </div>
    );
  }

  const availableCopies = copies.filter((c) => c.status === 'available');
  const primaryCopy = availableCopies[0] ?? copies[0] ?? null;

  return (
    <div className="page-container animate-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-[#72758C] mb-6" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-[#4657E8] transition-colors">Home</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link to="/search" className="hover:text-[#4657E8] transition-colors">Explore Books</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="text-[#171A2E] font-medium truncate" aria-current="page">{book.title}</span>
      </nav>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* ─── Main info ─────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="card p-6 sm:p-8 flex flex-col sm:flex-row gap-6">
            <div
              className="w-32 h-44 sm:w-40 sm:h-56 rounded-2xl flex-shrink-0 flex flex-col items-center justify-center shadow-card relative overflow-hidden mx-auto sm:mx-0"
              style={{
                background: `linear-gradient(135deg, ${book.coverColor ?? '#171B4D'} 0%, ${book.coverColor ?? '#4657E8'}cc 100%)`,
              }}
            >
              <div className="absolute left-0 inset-y-0 w-3 bg-black/20" />
              <BookOpen size={44} className="text-white/80 mb-2" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/75 px-3 text-center line-clamp-2">
                {book.category}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#EEF0FF] text-[#4657E8]">
                  <Tag size={11} />
                  {book.category}
                </span>
                <AvailabilityBadge
                  status={availableCopies.length > 0 ? 'available' : 'unavailable'}
                  count={availableCopies.length}
                />
                {book.edition && (
                  <span className="badge bg-slate-100 text-[#72758C] border border-slate-200">
                    {book.edition}
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171A2E] mb-2 leading-tight">
                {book.title}
              </h1>
              <p className="text-[#72758C] text-base font-medium mb-4">{book.authors.join(', ')}</p>

              <div className="flex items-center gap-3 mb-5">
                <StarDisplay rating={book.averageRating} />
                <span className="text-[#171A2E] font-bold text-sm">
                  {book.averageRating > 0 ? book.averageRating.toFixed(1) : 'No ratings'}
                </span>
                <span className="text-[#72758C] text-sm">
                  ({book.reviewCount} review{book.reviewCount !== 1 ? 's' : ''})
                </span>
              </div>

              {book.description && (
                <p className="text-[#72758C] leading-relaxed text-sm">{book.description}</p>
              )}
            </div>
          </div>

          {/* Metadata Strip */}
          <div className="card p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Hash, label: 'ISBN', value: book.isbn },
              { icon: Building, label: 'Publisher', value: book.publisher || '—' },
              { icon: Calendar, label: 'Publish Year', value: book.publishYear?.toString() ?? '—' },
              { icon: Copy, label: 'Availability', value: `${book.availableCopies}/${book.totalCopies} copies` },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-[#F7F8FC] rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-[#72758C] text-xs mb-1">
                  <Icon size={13} className="text-[#4657E8]" />
                  <span>{label}</span>
                </div>
                <p className="text-sm font-semibold text-[#171A2E] font-mono truncate">{value}</p>
              </div>
            ))}
          </div>

          {/* Keywords */}
          {book.keywords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {book.keywords.map((k) => (
                <Link
                  key={k}
                  to={`/search?q=${encodeURIComponent(k)}`}
                  className="text-xs font-medium bg-white hover:bg-[#EEF0FF] border border-slate-200 hover:border-primary-200 text-[#72758C] hover:text-[#4657E8] px-3 py-1.5 rounded-full transition-all"
                >
                  #{k}
                </Link>
              ))}
            </div>
          )}

          {/* Tabs: Copies / Reviews */}
          <div>
            <div
              className="flex border-b border-slate-200 mb-5"
              role="tablist"
              aria-label="Book information tabs"
            >
              {(['copies', 'reviews'] as const).map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  id={`tab-${tab}`}
                  aria-selected={activeTab === tab}
                  aria-controls={`panel-${tab}`}
                  onClick={() => setActiveTab(tab)}
                  className={clsx(
                    'px-5 py-2.5 text-sm font-semibold transition-colors border-b-2 -mb-px focus-visible:outline-none',
                    activeTab === tab
                      ? 'border-[#4657E8] text-[#4657E8]'
                      : 'border-transparent text-[#72758C] hover:text-[#171A2E]'
                  )}
                >
                  {tab === 'copies' ? `Physical Copies (${copies.length})` : `Reviews (${reviews.length})`}
                </button>
              ))}
            </div>

            <div
              id="panel-copies"
              role="tabpanel"
              aria-labelledby="tab-copies"
              hidden={activeTab !== 'copies'}
            >
              <div className={clsx('grid sm:grid-cols-2 gap-4', activeTab === 'copies' && 'animate-in')}>
                {copies.length === 0 ? (
                  <div className="card p-8 text-center sm:col-span-2">
                    <Copy size={32} className="text-slate-300 mx-auto mb-2" />
                    <p className="text-[#72758C]">No physical copies registered yet.</p>
                  </div>
                ) : (
                  copies.map((copy, i) => <LocationCard key={copy.id} copy={copy} index={i} />)
                )}
              </div>
            </div>

            <div
              id="panel-reviews"
              role="tabpanel"
              aria-labelledby="tab-reviews"
              hidden={activeTab !== 'reviews'}
            >
              <div className={clsx('space-y-4', activeTab === 'reviews' && 'animate-in')}>
                {firebaseUser && (
                  <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
                    {myReview ? (
                      <>
                        <div>
                          <p className="text-sm font-semibold text-[#171A2E]">You reviewed this book</p>
                          <StarDisplay rating={myReview.rating} size={14} />
                        </div>
                        <button
                          className="btn-ghost btn-sm text-[#EF5365] hover:bg-rose-50"
                          onClick={handleDeleteReview}
                        >
                          Delete my review
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-[#72758C]">Share your thoughts with fellow students</p>
                        <button className="btn-outline btn-sm" onClick={() => setShowReviewModal(true)}>
                          Write a Review
                        </button>
                      </>
                    )}
                  </div>
                )}

                {reviews.length === 0 ? (
                  <div className="card p-8 text-center">
                    <Star size={32} className="text-slate-300 mx-auto mb-2" />
                    <p className="text-[#72758C]">No reviews yet. Be the first to review!</p>
                  </div>
                ) : (
                  reviews.map((r) => (
                    <div key={r.id} className="card p-5">
                      <div className="flex items-start justify-between mb-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#EEF0FF] flex items-center justify-center">
                            <User size={14} className="text-[#4657E8]" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#171A2E]">{r.studentName}</p>
                            <StarDisplay rating={r.rating} size={12} />
                          </div>
                        </div>
                        <span className="text-xs text-[#72758C]">
                          {r.createdAt?.toDate?.()?.toLocaleDateString() ?? ''}
                        </span>
                      </div>
                      <p className="text-[#171A2E]/85 text-sm leading-relaxed">{r.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ─── Sidebar ───────────────────────────────── */}
        <div className="space-y-5">
          {/* Prominent Smart Location Panel */}
          <div className="rounded-2xl bg-[#171B4D] text-white p-6 shadow-glass">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                <Compass size={18} className="text-[#26C6DA]" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base">Smart Location</h2>
                <p className="text-xs text-indigo-200">Physical stack coordinates</p>
              </div>
            </div>

            {primaryCopy ? (
              <>
                <div className="grid grid-cols-3 gap-2 my-4">
                  <div className="bg-white/10 rounded-xl p-3 text-center">
                    <p className="text-[10px] uppercase tracking-wider text-indigo-200 mb-1">Rack</p>
                    <p className="font-mono font-bold text-lg text-[#26C6DA]">{primaryCopy.rackId}</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-3 text-center">
                    <p className="text-[10px] uppercase tracking-wider text-indigo-200 mb-1">Row</p>
                    <p className="font-mono font-bold text-lg text-white">{primaryCopy.rowNumber}</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-3 text-center">
                    <p className="text-[10px] uppercase tracking-wider text-indigo-200 mb-1">Shelf</p>
                    <p className="font-mono font-bold text-lg text-[#FFB547]">{primaryCopy.shelfId}</p>
                  </div>
                </div>
                <p className="text-xs text-indigo-200 flex items-start gap-2 leading-relaxed">
                  <MapPin size={14} className="text-[#26C6DA] flex-shrink-0 mt-0.5" />
                  <span>
                    Proceed to Rack <strong className="text-white">{primaryCopy.rackId}</strong>, Row{' '}
                    <strong className="text-white">{primaryCopy.rowNumber}</strong>, Shelf{' '}
                    <strong className="text-white">{primaryCopy.shelfId}</strong> (Accession{' '}
                    <span className="font-mono">{primaryCopy.accessionNumber}</span>).
                  </span>
                </p>
              </>
            ) : (
              <p className="text-sm text-indigo-200 mt-2">
                No physical copy location registered yet.
              </p>
            )}
          </div>

          {/* Action card */}
          <div className="card p-5">
            <h3 className="font-display font-bold text-[#171A2E] mb-3">Book Status</h3>
            <div className="space-y-2.5 mb-5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#72758C]">Total copies</span>
                <span className="text-[#171A2E] font-semibold">{copies.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#72758C]">Available</span>
                <span className="text-[#18B77A] font-semibold">{availableCopies.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#72758C]">Borrowed</span>
                <span className="text-[#F4A62A] font-semibold">
                  {copies.filter((c) => c.status === 'borrowed').length}
                </span>
              </div>
            </div>

            {firebaseUser ? (
              availableCopies.length > 0 ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm font-medium text-[#18B77A] text-center">
                  Available — visit the library desk or shelf!
                </div>
              ) : hasActiveReservation ? (
                <div className="p-3 bg-[#EEF0FF] border border-primary-200 rounded-xl text-sm font-semibold text-[#4657E8] text-center">
                  <Bookmark size={14} className="inline mr-1.5" />
                  Reservation Active
                </div>
              ) : (
                <button
                  className="btn-primary w-full"
                  onClick={handleReserve}
                  disabled={reserving}
                  id="reserve-book-btn"
                >
                  {reserving ? 'Reserving…' : 'Request Reservation'}
                </button>
              )
            ) : (
              <Link to="/login" className="btn-outline w-full">
                Sign in to Reserve
              </Link>
            )}
          </div>

          <Link to="/search" className="btn-ghost btn-sm w-full">
            <ArrowLeft size={14} />
            Back to Explore Books
          </Link>

          {/* Related books sidebar */}
          {related.length > 0 && (
            <div className="card p-5">
              <h3 className="font-display font-bold text-[#171A2E] mb-3 text-sm">Related Titles</h3>
              <div className="space-y-3">
                {related.map((b) => (
                  <Link
                    key={b.id}
                    to={`/books/${b.id}`}
                    className="flex gap-3 p-2 -mx-2 rounded-xl hover:bg-[#F7F8FC] transition-colors group"
                  >
                    <div
                      className="w-10 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: b.coverColor ?? '#171B4D' }}
                    >
                      <BookOpen size={16} className="text-white/70" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#171A2E] group-hover:text-[#4657E8] transition-colors line-clamp-2">
                        {b.title}
                      </p>
                      <p className="text-xs text-[#72758C] truncate">{b.authors[0]}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related books grid */}
      {related.length > 0 && (
        <div className="mt-14">
          <h2 className="section-title mb-6">You Might Also Like</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5">
            {related.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </div>
      )}

      {/* Review modal */}
      <Modal isOpen={showReviewModal} onClose={() => setShowReviewModal(false)} title="Write a Review">
        <div className="space-y-4">
          <div>
            <p className="label mb-2">Your Rating</p>
            <StarPicker value={reviewRating} onChange={setReviewRating} />
          </div>
          <div>
            <label className="label" htmlFor="review-comment">Your Review</label>
            <textarea
              id="review-comment"
              className="input resize-none"
              rows={4}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share what you thought about this book… (min 10 characters)"
            />
            <p className="text-xs text-[#72758C] mt-1">{reviewComment.length}/1000</p>
          </div>
          <div className="flex gap-3 justify-end">
            <button className="btn-secondary btn-sm" onClick={() => setShowReviewModal(false)}>
              Cancel
            </button>
            <button className="btn-primary btn-sm" onClick={handleSubmitReview} disabled={submittingReview}>
              {submittingReview ? 'Submitting…' : 'Submit Review'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
