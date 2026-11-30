import { Search, X } from 'lucide-react';
import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';

interface SearchBarProps {
  defaultValue?: string;
  onSearch?: (query: string) => void;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  autoFocus?: boolean;
  navigateOnSubmit?: boolean;
}

export function SearchBar({
  defaultValue = '',
  onSearch,
  placeholder = 'Search books, authors, ISBN or categories…',
  size = 'md',
  className,
  autoFocus = false,
  navigateOnSubmit = false,
}: SearchBarProps) {
  const [value, setValue] = useState(defaultValue);
  const navigate = useNavigate();

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const q = value.trim();
      if (navigateOnSubmit) {
        navigate(`/search?q=${encodeURIComponent(q)}`);
      } else {
        onSearch?.(q);
      }
    },
    [value, onSearch, navigate, navigateOnSubmit]
  );

  const handleClear = () => {
    setValue('');
    onSearch?.('');
  };

  const sizeClasses = {
    sm: 'h-9 text-sm pl-9 pr-10',
    md: 'h-12 text-sm pl-11 pr-12',
    lg: 'h-14 text-base pl-12 pr-28',
  };

  const iconSizes = { sm: 14, md: 16, lg: 18 };

  return (
    <form onSubmit={handleSubmit} role="search" className={clsx('relative', className)}>
      <div className="relative">
        <Search
          size={iconSizes[size]}
          className={clsx(
            'absolute left-3.5 top-1/2 -translate-y-1/2 text-[#72758C] pointer-events-none',
            size === 'lg' && 'left-4'
          )}
        />

        <input
          id="search-input"
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          autoComplete="off"
          className={clsx(
            'w-full bg-white border border-slate-200 text-[#171A2E] placeholder-[#72758C] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4657E8]/30 focus:border-[#4657E8]',
            sizeClasses[size],
            size === 'lg' ? 'rounded-2xl shadow-card' : 'rounded-xl shadow-soft'
          )}
          aria-label="Search books"
        />

        {value && (
          <button
            type="button"
            onClick={handleClear}
            className={clsx(
              'absolute top-1/2 -translate-y-1/2 text-[#72758C] hover:text-[#171A2E] transition-colors p-1',
              size === 'lg' ? 'right-24' : 'right-10'
            )}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}

        <button
          type="submit"
          className={clsx(
            'absolute right-2 top-1/2 -translate-y-1/2',
            size === 'lg'
              ? 'btn-primary btn-sm !py-2.5 !px-4 rounded-xl'
              : 'btn-ghost btn-sm !px-2.5'
          )}
          aria-label="Submit search"
        >
          {size === 'lg' ? 'Search' : <Search size={14} />}
        </button>
      </div>
    </form>
  );
}
