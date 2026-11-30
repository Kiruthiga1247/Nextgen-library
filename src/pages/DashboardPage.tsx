import { useState, useEffect } from 'react';
import {
  BookOpen, Clock, CheckCircle, XCircle, LayoutDashboard,
  Mail, BadgeCheck, BookMarked, AlertTriangle, Search, ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AvailabilityBadge } from '../components/ui/AvailabilityBadge';
import { BookCard } from '../components/ui/BookCard';
import { Skeleton, BookCardSkeleton } from '../components/ui/Skeleton';
import { ConfirmModal } from '../components/ui/Modal';
import { useAuth } from '../contexts/AuthContext';
import { reservationService } from '../services/reservationService';
import { loanService } from '../services/loanService';
import { bookService } from '../services/bookService';
import { searchService } from '../services/searchService';
import type { Reservation, Loan, Book } from '../types';
import toast from 'react-hot-toast';

function formatDate(ts: Reservation['createdAt'] | Loan['issuedAt'] | undefined | null) {
  if (!ts) return '—';
  try {
    return ts.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return '—';
  }
}

export function DashboardPage() {
  const { appUser, firebaseUser } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [recommended, setRecommended] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<Reservation | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!firebaseUser) return;
    setLoading(true);
    Promise.all([
      reservationService.getByStudent(firebaseUser.uid),
      loanService.getByStudent(firebaseUser.uid),
      bookService.getAll(false),
    ])
      .then(([res, lo, books]) => {
        setReservations(res);
        setLoans(lo);
        setRecommended(searchService.getPopular(books, 4));
      })
      .finally(() => setLoading(false));
  }, [firebaseUser]);

  const handleCancel = async () => {
    if (!cancelTarget || !firebaseUser) return;
    setCancelling(true);
    try {
      await reservationService.cancel(cancelTarget.id, firebaseUser.uid);
      setReservations((prev) =>
        prev.map((r) => (r.id === cancelTarget.id ? { ...r, status: 'cancelled' as const } : r))
      );
      toast.success('Reservation cancelled');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to cancel');
    } finally {
      setCancelling(false);
      setCancelTarget(null);
    }
  };

  const activeReservations = reservations.filter((r) => ['pending', 'approved'].includes(r.status));
  const activeLoans = loans.filter((l) => l.status === 'active' || l.status === 'overdue');
  const overdueLoans = loans.filter((l) => l.status === 'overdue');
  const returnedLoans = loans.filter((l) => l.status === 'returned');

  const statCards = [
    {
      label: 'Borrowed Now',
      value: activeLoans.length,
      icon: BookOpen,
      bg: 'bg-[#EEF0FF]',
      color: 'text-[#4657E8]',
    },
    {
      label: 'Active Reservations',
      value: activeReservations.length,
      icon: Clock,
      bg: 'bg-amber-50',
      color: 'text-[#F4A62A]',
    },
    {
      label: 'Overdue Books',
      value: overdueLoans.length,
      icon: AlertTriangle,
      bg: 'bg-rose-50',
      color: 'text-[#EF5365]',
    },
    {
      label: 'Completed Loans',
      value: returnedLoans.length,
      icon: CheckCircle,
      bg: 'bg-emerald-50',
      color: 'text-[#18B77A]',
    },
  ];

  return (
    <div className="page-container animate-in space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-[#171B4D] text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6 shadow-card">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#4657E8] to-[#26C6DA] flex items-center justify-center text-xl font-bold shadow-glow">
            {(appUser?.displayName ?? 'S').charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#26C6DA] mb-1">
              <LayoutDashboard size={12} />
              Student Dashboard
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Welcome back, {appUser?.displayName?.split(' ')[0] ?? 'Student'}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-indigo-200 mt-1">
              <span className="flex items-center gap-1">
                <Mail size={12} /> {appUser?.email}
              </span>
              {appUser?.studentId && (
                <span className="flex items-center gap-1">
                  <BadgeCheck size={12} /> {appUser.studentId}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/search"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#4657E8] hover:bg-[#3846D4] text-white shadow-glow transition-all"
          >
            <Search size={15} />
            Explore Books
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, bg, color }) => (
          <div key={label} className="stat-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#72758C]">{label}</span>
              <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon size={17} className={color} />
              </div>
            </div>
            <p className="font-display text-3xl font-bold text-[#171A2E]">{value}</p>
          </div>
        ))}
      </div>

      {/* Active Loans & Quick Actions */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#171A2E] flex items-center gap-2">
            <BookOpen size={18} className="text-[#4657E8]" />
            Books Currently Borrowed
          </h2>

          {loading ? (
            <div className="space-y-3">
              {[0, 1].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
            </div>
          ) : activeLoans.length === 0 ? (
            <div className="card p-8 text-center">
              <BookOpen size={30} className="text-slate-300 mx-auto mb-2" />
              <p className="font-semibold text-[#171A2E] text-sm">No active loans</p>
              <p className="text-xs text-[#72758C] mt-1">Visit the catalogue to find your next read.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeLoans.map((loan) => (
                <div key={loan.id} className="card p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF0FF] flex items-center justify-center flex-shrink-0">
                    <BookMarked size={18} className="text-[#4657E8]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/books/${loan.bookId}`}
                      className="font-semibold text-[#171A2E] hover:text-[#4657E8] text-sm truncate block"
                    >
                      {loan.bookTitle}
                    </Link>
                    <p className="text-xs text-[#72758C] font-mono">{loan.accessionNumber}</p>
                    <p className="text-xs text-[#72758C] mt-0.5">
                      Due:{' '}
                      <span className={loan.status === 'overdue' ? 'text-[#EF5365] font-semibold' : 'text-[#171A2E] font-medium'}>
                        {formatDate(loan.dueAt)}
                      </span>
                    </p>
                  </div>
                  <AvailabilityBadge status={loan.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <h2 className="font-display text-lg font-bold text-[#171A2E]">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/search" className="card-hover p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEF0FF] flex items-center justify-center">
                  <Search size={18} className="text-[#4657E8]" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-[#171A2E]">Find a Book</p>
                  <p className="text-xs text-[#72758C]">Search by title, author or ISBN</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-[#72758C]" />
            </Link>

            <Link to="/search?availability=available" className="card-hover p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <CheckCircle size={18} className="text-[#18B77A]" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-[#171A2E]">Available Now</p>
                  <p className="text-xs text-[#72758C]">Filter copies ready on shelves</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-[#72758C]" />
            </Link>

            <Link to="/about" className="card-hover p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center">
                  <BookOpen size={18} className="text-[#26C6DA]" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-[#171A2E]">Library Guide</p>
                  <p className="text-xs text-[#72758C]">How racks and reservations work</p>
                </div>
              </div>
              <ArrowRight size={16} className="text-[#72758C]" />
            </Link>
          </div>
        </div>
      </div>

      {/* Reservations Section */}
      <div>
        <h2 className="font-display text-lg font-bold text-[#171A2E] mb-4 flex items-center gap-2">
          <Clock size={18} className="text-[#F4A62A]" />
          My Reservations
        </h2>

        {loading ? (
          <div className="space-y-3">
            {[0, 1].map((i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}
          </div>
        ) : reservations.length === 0 ? (
          <div className="card p-8 text-center">
            <Clock size={32} className="text-slate-300 mx-auto mb-3" />
            <p className="font-semibold text-[#171A2E] text-sm">No reservations yet</p>
            <Link to="/search" className="btn-outline btn-sm mt-4">Browse Books</Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {reservations.map((r) => (
              <div key={r.id} className="card p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/books/${r.bookId}`}
                    className="font-semibold text-[#171A2E] hover:text-[#4657E8] text-sm truncate block mb-0.5"
                  >
                    {r.bookTitle}
                  </Link>
                  <p className="text-xs text-[#72758C]">Requested: {formatDate(r.createdAt)}</p>
                  {r.updatedAt && r.status !== 'pending' && (
                    <p className="text-xs text-[#72758C]">Updated: {formatDate(r.updatedAt)}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <AvailabilityBadge status={r.status} />
                  {['pending', 'approved'].includes(r.status) && (
                    <button
                      className="btn-ghost btn-sm text-[#EF5365] hover:bg-rose-50 !px-2"
                      onClick={() => setCancelTarget(r)}
                      title="Cancel reservation"
                      aria-label={`Cancel reservation for ${r.bookTitle}`}
                    >
                      <XCircle size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Loan History */}
      {returnedLoans.length > 0 && (
        <div>
          <h2 className="font-display text-lg font-bold text-[#171A2E] mb-4 flex items-center gap-2">
            <CheckCircle size={18} className="text-[#18B77A]" />
            Borrowing History
          </h2>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F7F8FC] border-b border-slate-200">
                <tr>
                  {['Book', 'Accession #', 'Issued', 'Returned'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs text-[#72758C] font-semibold uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {returnedLoans.map((loan) => (
                  <tr key={loan.id} className="border-b border-slate-100 hover:bg-[#F7F8FC]/60">
                    <td className="px-4 py-3 font-medium text-[#171A2E]">{loan.bookTitle}</td>
                    <td className="px-4 py-3 font-mono text-[#72758C] text-xs">{loan.accessionNumber}</td>
                    <td className="px-4 py-3 text-[#72758C]">{formatDate(loan.issuedAt)}</td>
                    <td className="px-4 py-3 text-[#18B77A] font-medium">{formatDate(loan.returnedAt ?? undefined)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recommended Books */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-[#171A2E]">Recommended for You</h2>
          <Link to="/search" className="text-xs font-semibold text-[#4657E8] hover:underline">
            View all
          </Link>
        </div>
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => <BookCardSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recommended.map((book) => <BookCard key={book.id} book={book} />)}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title="Cancel Reservation"
        message={`Cancel your reservation for "${cancelTarget?.bookTitle}"?`}
        confirmLabel="Yes, Cancel"
        variant="warning"
        loading={cancelling}
      />
    </div>
  );
}
