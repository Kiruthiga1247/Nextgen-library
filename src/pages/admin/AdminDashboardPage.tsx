import { useState, useEffect } from 'react';
import {
  BookOpen, Copy, ArrowLeftRight, Clock, AlertTriangle,
  TrendingUp, Users, Library, BarChart3, PieChart, ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminSidebar } from '../../components/layout/AdminSidebar';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { statsService } from '../../services/statsService';
import { auditService } from '../../services/auditService';
import { bookService } from '../../services/bookService';
import type { LibraryStats, AuditLog, Book } from '../../types';

function StatCard({
  icon: Icon,
  label,
  value,
  bg,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  bg: string;
  color: string;
}) {
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[#72758C] text-xs font-semibold">{label}</p>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${bg}`}>
          <Icon size={17} className={color} />
        </div>
      </div>
      <p className="font-display text-3xl font-bold text-[#171A2E]">{value}</p>
    </div>
  );
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState<LibraryStats | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      statsService.getLibraryStats(),
      auditService.getRecent(8),
      bookService.getAll(false),
    ])
      .then(([s, logs, b]) => {
        setStats(s);
        setAuditLogs(logs);
        setBooks(b);
      })
      .finally(() => setLoading(false));
  }, []);

  // Category distribution from actual books
  const categoryCounts = books.reduce<Record<string, number>>((acc, book) => {
    acc[book.category] = (acc[book.category] ?? 0) + 1;
    return acc;
  }, {});
  const categoryEntries = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxCategoryCount = Math.max(1, ...categoryEntries.map(([, c]) => c));

  // Circulation breakdown
  const totalCopies = stats?.totalCopies ?? 0;
  const availablePct = totalCopies > 0 ? Math.round(((stats?.availableCopies ?? 0) / totalCopies) * 100) : 0;
  const borrowedPct = totalCopies > 0 ? Math.round(((stats?.borrowedCopies ?? 0) / totalCopies) * 100) : 0;

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content animate-in space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#EEF0FF] flex items-center justify-center">
              <Library size={20} className="text-[#4657E8]" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#171A2E]">Admin Overview</h1>
              <p className="text-[#72758C] text-sm">Library inventory, circulation, and recent activity</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to="/admin/books" className="btn-outline btn-sm">Manage Books</Link>
            <Link to="/admin/loans" className="btn-primary btn-sm">Issue / Return</Link>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-4">
          {loading ? (
            Array.from({ length: 7 }).map((_, i) => <StatCardSkeleton key={i} />)
          ) : stats ? (
            <>
              <StatCard icon={BookOpen} label="Total Books" value={stats.totalTitles} bg="bg-[#EEF0FF]" color="text-[#4657E8]" />
              <StatCard icon={Copy} label="Total Copies" value={stats.totalCopies} bg="bg-indigo-50" color="text-indigo-600" />
              <StatCard icon={TrendingUp} label="Available" value={stats.availableCopies} bg="bg-emerald-50" color="text-[#18B77A]" />
              <StatCard icon={ArrowLeftRight} label="Issued" value={stats.borrowedCopies} bg="bg-amber-50" color="text-[#F4A62A]" />
              <StatCard icon={Clock} label="Reservations" value={stats.pendingReservations} bg="bg-cyan-50" color="text-[#26C6DA]" />
              <StatCard icon={Users} label="Active Loans" value={stats.activeLoans} bg="bg-violet-50" color="text-violet-600" />
              <StatCard icon={AlertTriangle} label="Overdue" value={stats.overdueLoans} bg="bg-rose-50" color="text-[#EF5365]" />
            </>
          ) : null}
        </div>

        {/* Analytics & Category Distribution */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Category Distribution */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <BarChart3 size={18} className="text-[#4657E8]" />
                <h2 className="font-display font-bold text-[#171A2E]">Category Distribution</h2>
              </div>
              <span className="text-xs text-[#72758C]">{books.length} active titles</span>
            </div>

            {categoryEntries.length === 0 ? (
              <p className="text-sm text-[#72758C] py-8 text-center">No catalogue data available yet.</p>
            ) : (
              <div className="space-y-3.5">
                {categoryEntries.map(([category, count]) => (
                  <div key={category}>
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <span className="text-[#171A2E]">{category}</span>
                      <span className="text-[#72758C]">{count} title{count !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="h-2.5 bg-[#EEF0FF] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#4657E8] to-[#26C6DA] rounded-full transition-all duration-500"
                        style={{ width: `${Math.round((count / maxCategoryCount) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Borrowing Analytics */}
          <div className="card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <PieChart size={18} className="text-[#26C6DA]" />
                  <h2 className="font-display font-bold text-[#171A2E]">Borrowing Analytics</h2>
                </div>
                <span className="text-xs text-[#72758C]">Live copy utilization</span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4">
                  <p className="text-xs font-semibold text-[#18B77A] mb-1">Available Rate</p>
                  <p className="font-display text-3xl font-bold text-[#171A2E]">{availablePct}%</p>
                  <p className="text-xs text-[#72758C] mt-1">{stats?.availableCopies ?? 0} of {totalCopies} copies</p>
                </div>
                <div className="rounded-2xl bg-amber-50 border border-amber-100 p-4">
                  <p className="text-xs font-semibold text-[#F4A62A] mb-1">Issued Rate</p>
                  <p className="font-display text-3xl font-bold text-[#171A2E]">{borrowedPct}%</p>
                  <p className="text-xs text-[#72758C] mt-1">{stats?.borrowedCopies ?? 0} currently borrowed</p>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
              <Link to="/admin/books" className="text-xs font-semibold text-[#4657E8] hover:underline flex items-center gap-1">
                Books <ArrowRight size={12} />
              </Link>
              <Link to="/admin/copies" className="text-xs font-semibold text-[#4657E8] hover:underline flex items-center gap-1">
                Book Copies <ArrowRight size={12} />
              </Link>
              <Link to="/admin/reservations" className="text-xs font-semibold text-[#4657E8] hover:underline flex items-center gap-1">
                Reservations <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>

        {/* Recent transactions / audit logs */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-[#171A2E]">Recent Transactions</h2>
            <Link to="/admin/audit" className="text-xs font-semibold text-[#4657E8] hover:underline">
              View full audit log
            </Link>
          </div>
          <div className="card overflow-hidden">
            {auditLogs.length === 0 ? (
              <div className="p-8 text-center text-[#72758C] text-sm">No activity recorded yet.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <div key={log.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm hover:bg-[#F7F8FC]/60">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#4657E8] bg-[#EEF0FF] px-2 py-0.5 rounded-md">
                        {log.action}
                      </span>
                      <span className="text-[#72758C] ml-2.5 text-xs">
                        by <strong className="text-[#171A2E]">{log.actorName}</strong>
                      </span>
                    </div>
                    <span className="text-xs text-[#72758C] flex-shrink-0">
                      {log.timestamp?.toDate?.()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) ?? ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
