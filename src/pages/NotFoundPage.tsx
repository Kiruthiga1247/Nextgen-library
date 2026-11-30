import { Link } from 'react-router-dom';
import { BookOpen, Home, Search } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="text-center animate-in max-w-md">
        <div className="relative inline-block mb-6">
          <div className="w-24 h-24 rounded-3xl bg-[#EEF0FF] flex items-center justify-center mx-auto">
            <BookOpen size={40} className="text-[#4657E8]" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#171B4D] text-white rounded-full flex items-center justify-center text-sm font-bold shadow-card">
            ?
          </div>
        </div>

        <h1 className="font-display text-6xl font-extrabold text-[#171B4D] mb-2">404</h1>
        <h2 className="font-display text-xl font-bold text-[#171A2E] mb-3">Page Not Found</h2>
        <p className="text-[#72758C] text-sm mb-8 leading-relaxed">
          The page you're looking for doesn't exist or may have been moved. Perhaps you were searching for a book?
        </p>

        <div className="flex flex-wrap gap-3 justify-center">
          <Link to="/" className="btn-primary">
            <Home size={16} />
            Go Home
          </Link>
          <Link to="/search" className="btn-outline">
            <Search size={16} />
            Explore Books
          </Link>
        </div>
      </div>
    </div>
  );
}
