import { Link } from 'react-router-dom';
import { BookOpen, MapPin, Shield, Search, ArrowRight } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="page-container animate-in max-w-4xl">
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 bg-[#EEF0FF] rounded-full px-3.5 py-1 mb-4 text-[#4657E8] text-xs font-bold uppercase tracking-wider">
          <BookOpen size={14} />
          About NEXTGEN LIBRARY
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#171A2E] mb-4">
          Your campus library, built for speed and clarity
        </h1>
        <p className="text-[#72758C] text-base leading-relaxed">
          NEXTGEN LIBRARY helps students search the catalogue with typo tolerance,
          locate the exact rack, row, and shelf for every physical copy, and reserve or review titles
          while giving librarians real-time inventory, circulation, and audit tools.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-5 mb-10">
        <div className="card p-6">
          <div className="w-11 h-11 rounded-2xl bg-[#EEF0FF] flex items-center justify-center mb-4">
            <Search size={20} className="text-[#4657E8]" />
          </div>
          <h2 className="font-display font-bold text-[#171A2E] mb-1.5">Smart Search</h2>
          <p className="text-[#72758C] text-sm leading-relaxed">
            Multi-field matching across title, author, ISBN, category, and keywords.
          </p>
        </div>
        <div className="card p-6">
          <div className="w-11 h-11 rounded-2xl bg-cyan-50 flex items-center justify-center mb-4">
            <MapPin size={20} className="text-[#26C6DA]" />
          </div>
          <h2 className="font-display font-bold text-[#171A2E] mb-1.5">Shelf Precision</h2>
          <p className="text-[#72758C] text-sm leading-relaxed">
            Every physical copy lists its accession number, rack, row, and shelf status.
          </p>
        </div>
        <div className="card p-6">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 flex items-center justify-center mb-4">
            <Shield size={20} className="text-[#18B77A]" />
          </div>
          <h2 className="font-display font-bold text-[#171A2E] mb-1.5">Role-Based Access</h2>
          <p className="text-[#72758C] text-sm leading-relaxed">
            Separate workflows for students and librarians, with full loan and audit tracking.
          </p>
        </div>
      </div>

      <div className="card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 bg-[#171B4D] text-white border-0">
        <div>
          <h2 className="font-display font-bold text-lg">Ready to explore the catalogue?</h2>
          <p className="text-indigo-200 text-sm">Browse available books or sign in to reserve a copy.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/search" className="btn-primary btn-sm">
            Explore Books <ArrowRight size={14} />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
