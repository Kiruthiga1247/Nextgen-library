import { useState, useEffect } from 'react';
import { FileText, User, Clock, Search } from 'lucide-react';
import { AdminSidebar } from '../../components/layout/AdminSidebar';
import { TableRowSkeleton } from '../../components/ui/Skeleton';
import { Pagination } from '../../components/ui/Pagination';
import { auditService } from '../../services/auditService';
import type { AuditLog } from '../../types';

const PAGE_SIZE = 20;

const ACTION_COLORS: Record<string, string> = {
  'book.created': 'bg-emerald-50 text-[#18B77A]',
  'book.updated': 'bg-[#EEF0FF] text-[#4657E8]',
  'book.archived': 'bg-amber-50 text-[#F4A62A]',
  'copy.created': 'bg-emerald-50 text-[#18B77A]',
  'copy.updated': 'bg-[#EEF0FF] text-[#4657E8]',
  'copy.deleted': 'bg-rose-50 text-[#EF5365]',
  'loan.issued': 'bg-[#EEF0FF] text-[#4657E8]',
  'loan.returned': 'bg-emerald-50 text-[#18B77A]',
  'reservation.created': 'bg-cyan-50 text-cyan-700',
  'reservation.approved': 'bg-emerald-50 text-[#18B77A]',
  'reservation.cancelled': 'bg-rose-50 text-[#EF5365]',
  'reservation.fulfilled': 'bg-purple-50 text-purple-700',
  'review.created': 'bg-amber-50 text-[#F4A62A]',
  'review.deleted': 'bg-rose-50 text-[#EF5365]',
};

export function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    auditService.getRecent(200).then(setLogs).finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter((l) => {
    const q = searchQuery.toLowerCase();
    return (
      !q ||
      l.action.toLowerCase().includes(q) ||
      l.actorName.toLowerCase().includes(q) ||
      l.targetType.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content animate-in">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#EEF0FF] flex items-center justify-center">
              <FileText size={20} className="text-[#4657E8]" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#171A2E]">Audit Logs</h1>
              <p className="text-[#72758C] text-sm">System activity — {filtered.length} records</p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#72758C]" />
            <input
              type="search"
              placeholder="Filter by action or user…"
              className="input pl-9 h-10 text-sm"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            />
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F7F8FC] border-b border-slate-200">
                <tr>
                  {['Timestamp', 'Action', 'User', 'Target', 'Details'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs text-[#72758C] font-semibold uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />)
                ) : paged.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-[#72758C]">
                      <Clock size={28} className="mx-auto mb-2 text-slate-300" />
                      No audit logs found
                    </td>
                  </tr>
                ) : (
                  paged.map((log) => (
                    <tr key={log.id} className="border-b border-slate-100 hover:bg-[#F7F8FC]/60">
                      <td className="px-4 py-3.5 text-[#72758C] text-xs whitespace-nowrap">
                        {log.timestamp?.toDate?.()?.toLocaleString() ?? '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`font-mono text-xs font-semibold px-2.5 py-1 rounded-full ${ACTION_COLORS[log.action] ?? 'bg-slate-100 text-[#171A2E]'}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5 text-[#171A2E] font-medium">
                          <User size={13} className="text-[#4657E8]" />
                          <span className="text-xs">{log.actorName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="badge bg-slate-100 text-[#72758C] text-xs">
                          {log.targetType}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-[#72758C] text-xs max-w-[220px] truncate">
                        {log.details && Object.keys(log.details).length > 0
                          ? JSON.stringify(log.details).slice(0, 80)
                          : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-slate-100 flex justify-end">
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
