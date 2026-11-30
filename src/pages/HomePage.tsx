import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, MapPin, Bookmark, Search, CheckCircle2,
  ChevronRight, Star, Users, Book, Compass, ArrowRight, Sparkles,
} from 'lucide-react';
import heroImg from '../assets/hero.png';
import { SearchBar } from '../components/ui/SearchBar';
import { BookCard } from '../components/ui/BookCard';
import { BookCardSkeleton } from '../components/ui/Skeleton';
import { bookService } from '../services/bookService';
import { searchService } from '../services/searchService';
import type { Book as BookType } from '../types';
import { BOOK_CATEGORIES } from '../data/sampleData';

const FEATURES = [
  {
    icon: Search,
    title: 'Smart Book Discovery',
    desc: 'Search across titles, authors, ISBNs, categories, and keywords with built-in typo tolerance.',
    color: 'text-[#4657E8]',
    bg: 'bg-[#EEF0FF]',
  },
  {
    icon: MapPin,
    title: 'Intelligent Rack Locator',
    desc: 'Pinpoint every copy by rack, row, and shelf number before you even walk into the stacks.',
    color: 'text-[#26C6DA]',
    bg: 'bg-cyan-50',
  },
  {
    icon: CheckCircle2,
    title: 'Instant Availability',
    desc: 'See live copy counts and circulation status across every physical edition in real time.',
    color: 'text-[#18B77A]',
    bg: 'bg-emerald-50',
  },
  {
    icon: Bookmark,
    title: 'Easy Reservations',
    desc: 'Request holds on checked-out titles and track approvals directly from your student dashboard.',
    color: 'text-[#F4A62A]',
    bg: 'bg-amber-50',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Search,
    title: 'Discover a Book',
    desc: 'Search the campus catalogue by topic, author, course keyword, or ISBN.',
  },
  {
    step: '02',
    icon: Compass,
    title: 'Find Its Location',
    desc: 'Check live availability and view the exact rack, row, and shelf coordinates.',
  },
  {
    step: '03',
    icon: BookOpen,
    title: 'Borrow and Enjoy',
    desc: 'Pick up your copy at the desk or reserve an in-use title in one click.',
  },
];

export function HomePage() {
  const [featuredBooks, setFeaturedBooks] = useState<BookType[]>([]);
  const [totalBooks, setTotalBooks] = useState<number>(0);
  const [totalAvailable, setTotalAvailable] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookService
      .getAll(false)
      .then((books) => {
        setTotalBooks(books.length);
        setTotalAvailable(books.reduce((sum, b) => sum + b.availableCopies, 0));
        setFeaturedBooks(searchService.getPopular(books, 6));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    {
      icon: Book,
      value: totalBooks > 0 ? `${totalBooks} Titles` : '10,000+ Books',
      label: totalBooks > 0 ? 'Active in catalogue' : 'Demo campus capacity',
    },
    {
      icon: CheckCircle2,
      value: totalAvailable > 0 ? `${totalAvailable} Copies` : 'Real-Time',
      label: 'Ready for pickup',
    },
    {
      icon: Users,
      value: '5,000+ (Demo)',
      label: 'Campus student capacity',
    },
    {
      icon: Star,
      value: '99% (Demo)',
      label: 'Shelf location precision',
    },
  ];

  return (
    <div className="animate-in">
      {/* ─── Hero Section ──────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#171B4D] text-white">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 30%, #4657E8 0%, transparent 45%), radial-gradient(circle at 85% 20%, #26C6DA 0%, transparent 35%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider uppercase text-[#26C6DA]">
                <Sparkles size={13} />
                Your Knowledge, Reimagined
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.08] text-white">
                Discover More.
                <br />
                <span className="text-gradient">Learn Beyond.</span>
              </h1>

              <p className="text-indigo-200 text-base sm:text-lg max-w-xl leading-relaxed">
                Your intelligent campus library. Discover books, explore knowledge and locate every book with precision.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/search"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-[#4657E8] hover:bg-[#3846D4] text-white shadow-glow transition-all"
                >
                  Explore Library
                  <ArrowRight size={16} />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-white/10 hover:bg-white/15 border border-white/15 text-white transition-all"
                >
                  Discover Features
                </a>
              </div>

              {/* Search Bar */}
              <div className="pt-2 max-w-xl">
                <SearchBar
                  size="lg"
                  navigateOnSubmit
                  placeholder="Search books, authors, ISBN or categories..."
                />
                <div className="flex flex-wrap gap-2 mt-3.5">
                  {BOOK_CATEGORIES.slice(0, 6).map((cat) => (
                    <Link
                      key={cat}
                      to={`/search?category=${encodeURIComponent(cat)}`}
                      className="text-xs font-medium text-indigo-200 hover:text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-full px-3 py-1 transition-all"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Visual */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-white/5 shadow-glass p-3">
                <img
                  src={heroImg}
                  alt="NEXTGEN LIBRARY digital catalogue and shelf locator preview"
                  className="w-full h-72 sm:h-80 object-cover rounded-2xl"
                />

                {/* Floating Info Cards */}
                <div className="hidden sm:flex items-center gap-2.5 absolute -left-4 top-8 bg-white text-[#171A2E] rounded-2xl px-4 py-2.5 shadow-glass border border-slate-100">
                  <div className="w-8 h-8 rounded-xl bg-[#EEF0FF] flex items-center justify-center">
                    <BookOpen size={16} className="text-[#4657E8]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">10,000+ Books</p>
                    <p className="text-[11px] text-[#72758C]">Campus target (Demo)</p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-2.5 absolute -right-3 top-1/2 -translate-y-1/2 bg-white text-[#171A2E] rounded-2xl px-4 py-2.5 shadow-glass border border-slate-100">
                  <div className="w-8 h-8 rounded-xl bg-cyan-50 flex items-center justify-center">
                    <MapPin size={16} className="text-[#26C6DA]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">Smart Book Locator</p>
                    <p className="text-[11px] text-[#72758C]">Rack · Row · Shelf</p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-2.5 absolute left-6 -bottom-3 bg-white text-[#171A2E] rounded-2xl px-4 py-2.5 shadow-glass border border-slate-100">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center">
                    <CheckCircle2 size={16} className="text-[#18B77A]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">Real-time Availability</p>
                    <p className="text-[11px] text-[#72758C]">
                      {totalAvailable > 0 ? `${totalAvailable} copies ready now` : 'Live copy tracking'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats Strip ───────────────────────────────────── */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#EEF0FF] flex items-center justify-center flex-shrink-0">
                  <Icon size={20} className="text-[#4657E8]" />
                </div>
                <div>
                  <p className="font-display text-lg sm:text-xl font-bold text-[#171A2E]">{value}</p>
                  <p className="text-xs text-[#72758C]">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Feature Highlights ────────────────────────────── */}
      <section id="features" className="page-container">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#4657E8] bg-[#EEF0FF] px-3 py-1 rounded-full mb-3">
            Built for Modern Campuses
          </span>
          <h2 className="section-title">Everything You Need in One Library</h2>
          <p className="section-subtitle">
            Designed for fast student discovery and effortless librarian operations.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
            <div key={title} className="card p-6 hover:border-[#4657E8]/40 hover:shadow-card-hover transition-all duration-300">
              <div className={`w-12 h-12 ${bg} rounded-2xl flex items-center justify-center mb-4`}>
                <Icon size={22} className={color} />
              </div>
              <h3 className="font-display font-bold text-[#171A2E] text-base mb-2">{title}</h3>
              <p className="text-[#72758C] text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Featured Books ────────────────────────────────── */}
      <section className="page-container pt-2">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="section-title">Featured Books</h2>
            <p className="section-subtitle">Popular titles from our campus collection</p>
          </div>
          <Link to="/search" className="btn-outline btn-sm">
            Explore all books <ChevronRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <BookCardSkeleton key={i} />)}
          </div>
        ) : featuredBooks.length > 0 ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-5">
            {featuredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center">
            <BookOpen size={40} className="text-slate-300 mx-auto mb-3" />
            <p className="text-[#171A2E] font-semibold">No books in the catalogue yet.</p>
            <p className="text-[#72758C] text-sm mt-1">
              Librarians can add books or import CSVs via the Admin Panel.
            </p>
          </div>
        )}
      </section>

      {/* ─── How It Works ──────────────────────────────────── */}
      <section className="page-container">
        <div className="bg-[#EEF0FF]/70 border border-primary-100 rounded-3xl p-8 sm:p-12">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">From search query to physical shelf in three simple steps.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft relative">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#EEF0FF] flex items-center justify-center">
                    <Icon size={20} className="text-[#4657E8]" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-primary-200">{step}</span>
                </div>
                <h3 className="font-display font-bold text-[#171A2E] text-lg mb-2">{title}</h3>
                <p className="text-[#72758C] text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Section ───────────────────────────────────── */}
      <section className="page-container pt-2">
        <div className="relative overflow-hidden rounded-3xl bg-[#171B4D] text-white p-8 sm:p-12 text-center shadow-glass">
          <div
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle at 80% 20%, #26C6DA 0%, transparent 45%)',
            }}
          />
          <div className="relative max-w-2xl mx-auto">
            <h2 className="font-display text-2xl sm:text-4xl font-bold mb-3">
              Your next great discovery starts here.
            </h2>
            <p className="text-indigo-200 mb-7 text-sm sm:text-base">
              Create your student account to reserve copies, post reviews, and track active loans.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-[#4657E8] hover:bg-[#3846D4] text-white shadow-glow transition-all"
              >
                Get Started Free <ArrowRight size={16} />
              </Link>
              <Link
                to="/search"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-all"
              >
                Explore Catalogue
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
