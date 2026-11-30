import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, BookOpen, X, SlidersHorizontal } from 'lucide-react';
import { SearchBar } from '../components/ui/SearchBar';
import { BookCard } from '../components/ui/BookCard';
import { BookCardSkeleton } from '../components/ui/Skeleton';
import { Pagination } from '../components/ui/Pagination';
import { Select } from '../components/ui/FormField';
import { bookService } from '../services/bookService';
import { searchService } from '../services/searchService';
import { BOOK_CATEGORIES } from '../data/sampleData';
import type { Book, SearchFilters } from '../types';

const PAGE_SIZE = 12;

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Categories' },
  ...BOOK_CATEGORIES.map((c) => ({ value: c, label: c })),
];

const AVAILABILITY_OPTIONS = [
  { value: 'all', label: 'Any Availability' },
  { value: 'available', label: 'Available Now' },
  { value: 'unavailable', label: 'Unavailable' },
];

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest First' },
];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const query = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? 'all';
  const availability = (searchParams.get('availability') ?? 'all') as SearchFilters['availability'];
  const sortBy = (searchParams.get('sort') ?? 'relevance') as SearchFilters['sortBy'];

  useEffect(() => {
    setLoading(true);
    bookService
      .getAll(false)
      .then((books) => {
        setAllBooks(books);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredBooks = useMemo(() => {
    return searchService.search(allBooks, {
      query,
      category: category === 'all' ? undefined : category,
      availability,
      sortBy,
    });
  }, [allBooks, query, category, availability, sortBy]);

  const totalPages = Math.ceil(filteredBooks.length / PAGE_SIZE);
  const pagedBooks = filteredBooks.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const updateParam = useCallback(
    (key: string, value: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (value === 'all' || value === 'relevance' || value === '') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
        return next;
      });
      setPage(1);
    },
    [setSearchParams]
  );

  const handleSearch = useCallback(
    (q: string) => {
      updateParam('q', q);
    },
    [updateParam]
  );

  const clearFilters = () => {
    setSearchParams(query ? { q: query } : {});
    setPage(1);
  };

  const hasActiveFilters = category !== 'all' || availability !== 'all' || sortBy !== 'relevance';

  return (
    <div className="animate-in">
      {/* Page Header */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4657E8] bg-[#EEF0FF] px-3 py-1 rounded-full mb-3">
              <SlidersHorizontal size={12} />
              Catalogue Discovery
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171A2E] mb-4">
              {query ? (
                <>
                  Results for <span className="text-[#4657E8]">"{query}"</span>
                </>
              ) : (
                'Explore the Library Catalogue'
              )}
            </h1>
            <SearchBar
              defaultValue={query}
              onSearch={handleSearch}
              size="lg"
              placeholder="Search books, authors, ISBN or categories..."
            />
          </div>
        </div>
      </section>

      <div className="page-container">
        {/* Filter toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <button
            id="toggle-filters-btn"
            className={`btn-sm flex items-center gap-2 ${showFilters ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setShowFilters((v) => !v)}
          >
            <Filter size={14} />
            Filters
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-[#FFB547]" />
            )}
          </button>

          <Select
            options={SORT_OPTIONS}
            value={sortBy}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="!w-auto !py-2 !text-xs font-medium"
            aria-label="Sort results"
          />

          {hasActiveFilters && (
            <button
              className="btn-ghost btn-sm text-[#EF5365] hover:bg-rose-50"
              onClick={clearFilters}
            >
              <X size={13} />
              Clear filters
            </button>
          )}

          {!loading && (
            <span className="text-[#72758C] text-sm font-medium ml-auto">
              {filteredBooks.length} result{filteredBooks.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Expanded filters */}
        {showFilters && (
          <div className="card p-5 mb-6 animate-slide-down">
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="label" htmlFor="filter-category">Category</label>
                <Select
                  id="filter-category"
                  options={CATEGORY_OPTIONS}
                  value={category}
                  onChange={(e) => updateParam('category', e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="filter-availability">Availability</label>
                <Select
                  id="filter-availability"
                  options={AVAILABILITY_OPTIONS}
                  value={availability ?? 'all'}
                  onChange={(e) => updateParam('availability', e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                {hasActiveFilters && (
                  <button
                    className="btn-outline btn-sm text-[#EF5365] border-rose-200 hover:bg-rose-50"
                    onClick={clearFilters}
                  >
                    <X size={13} />
                    Reset Filters
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Active filter chips */}
        {hasActiveFilters && !showFilters && (
          <div className="flex flex-wrap gap-2 mb-5">
            {category !== 'all' && (
              <span className="badge bg-[#EEF0FF] text-[#4657E8] border border-primary-200">
                {category}
                <button
                  onClick={() => updateParam('category', 'all')}
                  className="ml-1 hover:text-[#171B4D]"
                  aria-label="Remove category filter"
                >
                  <X size={11} />
                </button>
              </span>
            )}
            {availability !== 'all' && (
              <span className="badge bg-emerald-50 text-[#18B77A] border border-emerald-200">
                {availability === 'available' ? 'Available Now' : 'Unavailable'}
                <button
                  onClick={() => updateParam('availability', 'all')}
                  className="ml-1 hover:text-[#171A2E]"
                  aria-label="Remove availability filter"
                >
                  <X size={11} />
                </button>
              </span>
            )}
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <BookCardSkeleton key={i} />)}
          </div>
        ) : pagedBooks.length > 0 ? (
          <>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 animate-in">
              {pagedBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
            <div className="flex justify-center mt-10">
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          </>
        ) : (
          <div className="card p-16 text-center animate-in">
            <div className="w-16 h-16 rounded-2xl bg-[#EEF0FF] flex items-center justify-center mx-auto mb-4">
              <BookOpen size={30} className="text-[#4657E8]" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#171A2E] mb-2">No books found</h3>
            <p className="text-[#72758C] text-sm mb-6 max-w-md mx-auto">
              {query
                ? `No results for "${query}". Try different keywords, check spelling, or clear active filters.`
                : 'No books match the selected filters.'}
            </p>
            <div className="flex gap-3 justify-center">
              {hasActiveFilters && (
                <button className="btn-outline btn-sm" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
              {query && (
                <button className="btn-primary btn-sm" onClick={() => updateParam('q', '')}>
                  Browse all books
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
