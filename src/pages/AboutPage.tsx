import { Link } from 'react-router-dom';
import { BookOpen, MapPin, Shield, Search, ArrowRight } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="page-container animate-in max-w-4xl">
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 bg-primary-500/15 border border-primary-500/30 rounded-full px-3.5 py-1 mb-4 text-primary-300 text-xs font-medium">
          <BookOpen size={14} />
          About Next-Gen Library
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
          Your college library, built for speed and clarity
        </h1>
        <p className="text-slate-400 text-base leading-relaxed">
          Next-Gen Smart Library System helps students search the catalogue with typo tolerance,
          locate the exact rack, row, and shelf for every physical copy, and reserve or review titles
          while giving librarians real-time inventory, circulation, and audit tools.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-5 mb-10">
        <div className="card p-5">
          <Search size={20} className="text-primary-400 mb-3" />
          <h2 className="font-semibold text-white mb-1.5">Smart Search</h2>
          <p className="text-slate-400 text-sm">
            Multi-field matching across title, author, ISBN, category, and keywords.
          </p>
        </div>
        <div className="card p-5">
          <MapPin size={20} className="text-emerald-400 mb-3" />
          <h2 className="font-semibold text-white mb-1.5">Shelf Precision</h2>
          <p className="text-slate-400 text-sm">
            Every physical copy lists its accession number, rack, row, and shelf status.
          </p>
        </div>
        <div className="card p-5">
          <Shield size={20} className="text-purple-400 mb-3" />
          <h2 className="font-semibold text-white mb-1.5">Role-Based Access</h2>
          <p className="text-slate-400 text-sm">
            Separate workflows for students and librarians, with full loan and audit tracking.
          </p>
        </div>
      </div>

      <div className="card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-white">Ready to explore the catalogue?</h2>
          <p className="text-slate-400 text-sm">Browse available books or sign in to reserve a copy.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/search" className="btn-primary btn-sm">
            Browse Books <ArrowRight size={14} />
          </Link>
          <Link to="/login" className="btn-outline btn-sm">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
