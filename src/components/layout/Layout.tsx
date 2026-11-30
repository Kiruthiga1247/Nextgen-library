import { Link, Outlet } from 'react-router-dom';
import { BookOpen, Mail, MapPin, Phone } from 'lucide-react';
import { Navbar } from './Navbar';
import { Toaster } from 'react-hot-toast';

export function RootLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F7F8FC]">
      {/* Skip to main content (accessibility) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#4657E8] focus:text-white focus:rounded-xl focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="bg-[#171B4D] text-indigo-200 border-t border-white/10 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 bg-gradient-to-br from-[#4657E8] to-[#26C6DA] rounded-lg flex items-center justify-center">
                  <BookOpen size={16} className="text-white" />
                </div>
                <span className="font-display font-bold text-white tracking-tight">
                  NEXTGEN <span className="text-[#26C6DA]">LIBRARY</span>
                </span>
              </Link>
              <p className="text-sm text-indigo-200/80 max-w-md leading-relaxed">
                Your intelligent campus library. Search across academic collections, verify real-time copy availability, and locate every shelf with precision.
              </p>
            </div>

            <div>
              <h3 className="font-display font-semibold text-white text-sm mb-3">Navigation</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/search" className="hover:text-white transition-colors">Explore Books</Link></li>
                <li><Link to="/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link to="/dashboard" className="hover:text-white transition-colors">Student Dashboard</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-display font-semibold text-white text-sm mb-3">Campus Desk</h3>
              <ul className="space-y-2 text-sm text-indigo-200/80">
                <li className="flex items-center gap-2">
                  <MapPin size={14} className="text-[#26C6DA] flex-shrink-0" />
                  <span>Central Academic Block, Floor 1</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail size={14} className="text-[#26C6DA] flex-shrink-0" />
                  <span>library@campus.edu</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone size={14} className="text-[#26C6DA] flex-shrink-0" />
                  <span>+1 (555) 234-5678</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-indigo-300/70">
            <p>© {new Date().getFullYear()} NEXTGEN LIBRARY. All rights reserved.</p>
            <p>Built for modern academic discovery</p>
          </div>
        </div>
      </footer>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#171B4D',
            color: '#FFFFFF',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#18B77A', secondary: '#fff' } },
          error: { iconTheme: { primary: '#EF5365', secondary: '#fff' } },
          duration: 4000,
        }}
      />
    </div>
  );
}

export function AdminLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F7F8FC]">
      <Navbar />
      <div className="flex flex-1">
        <Outlet />
      </div>
    </div>
  );
}
