import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: (number | 'ellipsis')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('ellipsis');
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (page < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
  }

  return (
    <nav
      className={clsx('flex items-center gap-1', className)}
      aria-label="Pagination"
    >
      <button
        className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#E9E3D9] text-[#77766F] hover:bg-[#F8F5EF] hover:text-[#252923] disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-sans"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>

      {pages.map((p, i) =>
        p === 'ellipsis' ? (
          <span key={`e-${i}`} className="px-2 text-[#77766F] text-sm">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={clsx(
              'w-9 h-9 rounded-lg text-sm font-semibold transition-colors font-sans',
              p === page
                ? 'bg-[#254D3A] text-white shadow-sm'
                : 'text-[#77766F] border border-[#E9E3D9] hover:bg-[#F8F5EF] hover:text-[#252923]'
            )}
          >
            {p}
          </button>
        )
      )}

      <button
        className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#E9E3D9] text-[#77766F] hover:bg-[#F8F5EF] hover:text-[#252923] disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-sans"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}
