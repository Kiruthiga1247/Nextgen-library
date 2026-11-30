import { Link, Outlet } from 'react-router-dom';
import { BookOpen, Mail, MapPin, Phone } from 'lucide-react';
import { Navbar } from './Navbar';
import { Toaster } from 'react-hot-toast';

export function RootLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F8F5EF]">
      {/* Skip to main content (accessibility) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#254D3A] focus:text-white focus:rounded-lg focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#252923] text-[#E9E3D9] border-t border-white/5 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            {/* Brand */}
            <div className="md:col-span-2">
              <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
                <svg width="32" height="32" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="34" height="34" rx="8" fill="#254D3A"/>
                  <path d="M17 10 C17 10 10 11 10 17 L10 24 C10 24 13.5 22.5 17 22.5 C20.5 22.5 24 24 24 24 L24 17 C24 11 17 10 17 10Z" fill="white" fillOpacity="0.9"/>
                  <line x1="17" y1="10" x2="17" y2="22.5" stroke="#254D3A" strokeWidth="1.2"/>
                  <path d="M22 8 L22 20 L24 22 L24 10Z" fill="#C8754D"/>
                </svg>
                <div>
                  <span className="font-display font-bold text-white text-base leading-none block">Next-Gen</span>
                  <span className="text-[10px] text-[#C8754D] font-sans tracking-widest uppercase">Smart Library</span>
                </div>
              </Link>
              <p className="text-sm text-[#77766F] max-w-sm leading-relaxed font-sans">
                Your intelligent campus library. Search the academic collection, verify real-time copy availability, and locate every shelf with precision.
              </p>
            </div>

            {/* Navigation */}
            <div>
              <h3 className="font-sans font-semibold text-white text-xs uppercase tracking-widest mb-4">Navigation</h3>
              <ul className="space-y-2.5 text-sm font-sans">
                <li><Link to="/" className="text-[#77766F] hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/search" className="text-[#77766F] hover:text-white transition-colors">Explore Books</Link></li>
                <li><Link to="/about" className="text-[#77766F] hover:text-white transition-colors">About</Link></li>
                <li><Link to="/dashboard" className="text-[#77766F] hover:text-white transition-colors">Student Dashboard</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="font-sans font-semibold text-white text-xs uppercase tracking-widest mb-4">Campus Desk</h3>
              <ul className="space-y-3 text-sm font-sans text-[#77766F]">
                <li className="flex items-start gap-2">
                  <MapPin size={14} className="text-[#C8754D] flex-shrink-0 mt-0.5" />
                  <span>Central Academic Block, Floor 1</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail size={14} className="text-[#C8754D] flex-shrink-0" />
                  <span>library@campus.edu</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone size={14} className="text-[#C8754D] flex-shrink-0" />
                  <span>+1 (555) 234-5678</span>
                </li>
                <li className="flex items-start gap-2">
                  <BookOpen size={14} className="text-[#C8754D] flex-shrink-0 mt-0.5" />
                  <span>Mon–Sat · 8am – 9pm</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#77766F] font-sans">
            <p>© {new Date().getFullYear()} Next-Gen Smart Library. All rights reserved.</p>
            <p>Built for modern academic discovery</p>
          </div>
        </div>
      </footer>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#252923',
            color: '#F8F5EF',
            border: '1px solid #E9E3D9',
            borderRadius: '10px',
            fontSize: '14px',
            fontFamily: 'DM Sans, sans-serif',
          },
          success: { iconTheme: { primary: '#254D3A', secondary: '#fff' } },
          error: { iconTheme: { primary: '#C8754D', secondary: '#fff' } },
          duration: 4000,
        }}
      />
    </div>
  );
}

export function AdminLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F8F5EF]">
      <Navbar />
      <div className="flex flex-1">
        <Outlet />
      </div>
    </div>
  );
}
