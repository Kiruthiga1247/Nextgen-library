import { BookOpen, Star, Copy, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AvailabilityBadge } from './AvailabilityBadge';
import type { Book } from '../../types';
import { clsx } from 'clsx';

interface BookCardProps {
  book: Book;
  className?: string;
}

// Editorial book spine colors — warm, bookstore-inspired
const COVER_COLORS: [string, string][] = [
  ['#254D3A', '#1E3D2D'], // Forest green
  ['#C8754D', '#A05E3A'], // Terracotta
  ['#4A3728', '#32261A'], // Warm brown
  ['#2E4057', '#1D2F42'], // Slate blue
  ['#6B4D36', '#52392A'], // Cognac
  ['#3D5A3E', '#2D4330'], // Sage
  ['#7A3B1E', '#5E2D15'], // Auburn
  ['#4D3A5E', '#3A2B4A'], // Plum
  ['#1B4F5A', '#143D47'], // Teal
  ['#5C4A1E', '#453815'], // Antique gold
];

function getCoverColors(book: Book): [string, string] {
  const idx = book.title.charCodeAt(0) % COVER_COLORS.length;
  return COVER_COLORS[idx];
}

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1 text-xs text-[#77766F]">
      <Star size={11} className="fill-[#C8754D] text-[#C8754D]" />
      <span className="text-[#252923] font-semibold">{rating > 0 ? rating.toFixed(1) : '—'}</span>
      {count > 0 && <span>({count})</span>}
    </div>
  );
}

export function BookCard({ book, className }: BookCardProps) {
  const [colorTop, colorBottom] = getCoverColors(book);
  const availabilityStatus = book.availableCopies > 0 ? 'available' : 'unavailable';

  return (
    <Link
      to={`/books/${book.id}`}
      className={clsx(
        'group flex flex-col bg-white border border-[#E9E3D9] rounded-xl overflow-hidden hover:shadow-md hover:border-[#C8754D]/30 transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#254D3A] focus-visible:outline-none',
        className
      )}
      aria-label={`${book.title} by ${book.authors.join(', ')}`}
    >
      {/* Book spine cover */}
      <div
        className="relative h-44 flex flex-col items-center justify-end overflow-hidden"
        style={{ background: `linear-gradient(160deg, ${colorTop} 0%, ${colorBottom} 100%)` }}
      >
        {/* Spine line detail */}
        <div className="absolute left-0 inset-y-0 w-3 bg-black/20" />
        {/* Top page texture */}
        <div
          className="absolute top-0 left-3 right-0 h-2 opacity-30"
          style={{ background: 'repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 3px)' }}
        />
        {/* Category + icon */}
        <div className="relative text-center px-4 pb-5">
          <BookOpen size={36} className="text-white/70 mx-auto mb-2 group-hover:scale-110 transition-transform duration-300" />
          <p className="text-[10px] font-sans font-semibold uppercase tracking-widest text-white/60 line-clamp-1">
            {book.category}
          </p>
        </div>
        {/* Availability badge */}
        <div className="absolute top-2.5 right-2.5">
          <AvailabilityBadge status={availabilityStatus} />
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 p-4 pb-3">
        <h3 className="font-display font-bold text-[#252923] text-sm leading-snug line-clamp-2 mb-1 group-hover:text-[#254D3A] transition-colors">
          {book.title}
        </h3>
        <p className="text-[#77766F] text-xs mb-3 line-clamp-1 font-sans">
          {book.authors.join(', ')}
        </p>

        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F8F5EF] text-[#77766F] border border-[#E9E3D9]">
            {book.category}
          </span>
          <StarRating rating={book.averageRating} count={book.reviewCount} />
        </div>
      </div>

      <div className="px-4 py-3 border-t border-[#E9E3D9] bg-[#F8F5EF] flex items-center justify-between text-xs font-sans">
        <span className="flex items-center gap-1.5 text-[#77766F] font-medium">
          <Copy size={11} className="text-[#254D3A]" />
          {book.availableCopies}/{book.totalCopies} available
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-[#C8754D] group-hover:translate-x-0.5 transition-transform">
          View <ArrowRight size={11} />
        </span>
      </div>
    </Link>
  );
}
