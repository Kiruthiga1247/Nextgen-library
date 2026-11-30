import { BookOpen, Star, Copy, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AvailabilityBadge } from './AvailabilityBadge';
import type { Book } from '../../types';
import { clsx } from 'clsx';

interface BookCardProps {
  book: Book;
  className?: string;
}

const COVER_COLORS = [
  '#171B4D', '#4657E8', '#0F766E', '#7C2D12', '#312E81',
  '#1E3A8A', '#831843', '#4A1D96', '#0F3460', '#065F46',
];

function getCoverColor(book: Book): string {
  return book.coverColor ?? COVER_COLORS[book.title.charCodeAt(0) % COVER_COLORS.length];
}

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1 text-xs text-[#72758C]">
      <Star size={12} className="fill-[#FFB547] text-[#FFB547]" />
      <span className="text-[#171A2E] font-semibold">{rating > 0 ? rating.toFixed(1) : '—'}</span>
      {count > 0 && <span>({count})</span>}
    </div>
  );
}

export function BookCard({ book, className }: BookCardProps) {
  const coverColor = getCoverColor(book);
  const availabilityStatus = book.availableCopies > 0 ? 'available' : 'unavailable';

  return (
    <Link
      to={`/books/${book.id}`}
      className={clsx(
        'card-hover flex flex-col justify-between group focus-visible:ring-2 focus-visible:ring-[#4657E8] focus-visible:outline-none rounded-2xl overflow-hidden',
        className
      )}
      aria-label={`${book.title} by ${book.authors.join(', ')}`}
    >
      <div>
        {/* Cover */}
        <div
          className="relative h-44 flex items-center justify-center overflow-hidden px-4"
          style={{ background: `linear-gradient(135deg, ${coverColor} 0%, ${coverColor}cc 100%)` }}
        >
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 20%, #ffffff 1px, transparent 1px)',
              backgroundSize: '14px 14px',
            }}
          />
          <div className="absolute left-0 inset-y-0 w-2.5 bg-black/20" />
          <div className="relative text-center">
            <BookOpen size={40} className="text-white/80 mx-auto mb-2 group-hover:scale-110 transition-transform duration-300" />
            <p className="text-[11px] font-display font-semibold uppercase tracking-wider text-white/75 line-clamp-1 max-w-[160px]">
              {book.category}
            </p>
          </div>
          <div className="absolute top-3 right-3">
            <AvailabilityBadge status={availabilityStatus} />
          </div>
        </div>

        {/* Info */}
        <div className="p-4 pb-3">
          <h3 className="font-display font-bold text-[#171A2E] text-sm leading-snug line-clamp-2 mb-1 group-hover:text-[#4657E8] transition-colors">
            {book.title}
          </h3>
          <p className="text-[#72758C] text-xs mb-3 line-clamp-1">
            {book.authors.join(', ')}
          </p>

          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF0FF] text-[#4657E8]">
              {book.category}
            </span>
            <StarRating rating={book.averageRating} count={book.reviewCount} />
          </div>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-slate-100 bg-[#F7F8FC]/60 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-[#72758C] font-medium">
          <Copy size={12} className="text-[#4657E8]" />
          {book.availableCopies}/{book.totalCopies} available
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-[#4657E8] group-hover:translate-x-0.5 transition-transform">
          View Details <ArrowRight size={12} />
        </span>
      </div>
    </Link>
  );
}
