import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen, User, LogOut, LayoutDashboard, Library,
  Menu, X, ChevronDown, Shield,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/search', label: 'Explore Books', end: false },
  { to: '/about', label: 'About', end: false },
];

export function Navbar() {
  const { firebaseUser, appUser, isLibrarian } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate('/');
      toast.success('Logged out successfully');
    } catch {
      toast.error('Failed to log out');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E9E3D9] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group flex-shrink-0"
            aria-label="Next-Gen Smart Library home"
          >
            {/* SVG open-book logo */}
            <svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg" className="group-hover:scale-105 transition-transform">
              <rect width="34" height="34" rx="8" fill="#254D3A"/>
              <path d="M17 10 C17 10 10 11 10 17 L10 24 C10 24 13.5 22.5 17 22.5 C20.5 22.5 24 24 24 24 L24 17 C24 11 17 10 17 10Z" fill="white" fillOpacity="0.9"/>
              <line x1="17" y1="10" x2="17" y2="22.5" stroke="#254D3A" strokeWidth="1.2"/>
              <path d="M22 8 L22 20 L24 22 L24 10Z" fill="#C8754D"/>
            </svg>
            <div>
              <span className="font-display font-bold tracking-tight text-[#252923] text-base sm:text-lg leading-none">
                Next-Gen
              </span>
              <span className="block text-[10px] font-sans font-medium text-[#77766F] leading-none tracking-widest uppercase">
                Smart Library
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  clsx(
                    'px-3.5 py-2 rounded-lg text-sm font-medium transition-colors font-sans',
                    isActive
                      ? 'bg-[#F8F5EF] text-[#254D3A] font-semibold'
                      : 'text-[#77766F] hover:text-[#252923] hover:bg-[#F8F5EF]'
                  )
                }
              >
                {label}
              </NavLink>
            ))}
            {isLibrarian && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  clsx(
                    'px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 font-sans',
                    isActive
                      ? 'bg-[#254D3A] text-white'
                      : 'text-[#C8754D] hover:text-[#A05E3A] hover:bg-[#F8F5EF]'
                  )
                }
              >
                <Shield size={14} />
                Admin
              </NavLink>
            )}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2.5">
            {firebaseUser ? (
              <div className="relative">
                <button
                  id="profile-menu-btn"
                  onClick={() => setProfileOpen((o) => !o)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-[#F8F5EF] transition-colors group"
                  aria-haspopup="true"
                  aria-expanded={profileOpen}
                >
                  <div className="w-8 h-8 rounded-full bg-[#254D3A] border-2 border-[#E9E3D9] flex items-center justify-center">
                    <span className="text-xs font-bold text-white">
                      {(appUser?.displayName ?? firebaseUser.displayName ?? 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-[#252923] group-hover:text-[#254D3A] hidden sm:block max-w-[130px] truncate">
                    {appUser?.displayName ?? firebaseUser.displayName ?? 'User'}
                  </span>
                  <ChevronDown size={14} className={clsx('text-[#77766F] transition-transform', profileOpen && 'rotate-180')} />
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-[#E9E3D9] rounded-xl shadow-lg z-20 py-1.5 animate-slide-down">
                      <div className="px-4 py-2.5 border-b border-[#E9E3D9]">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#77766F]">Signed in as</p>
                        <p className="text-sm font-semibold text-[#252923] truncate">{firebaseUser.email}</p>
                      </div>
                      <Link
                        to="/dashboard"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#252923] hover:bg-[#F8F5EF] hover:text-[#254D3A] transition-colors"
                        onClick={() => setProfileOpen(false)}
                      >
                        <LayoutDashboard size={15} />
                        Dashboard
                      </Link>
                      {isLibrarian && (
                        <Link
                          to="/admin"
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#252923] hover:bg-[#F8F5EF] hover:text-[#254D3A] transition-colors"
                          onClick={() => setProfileOpen(false)}
                        >
                          <Library size={15} />
                          Admin Panel
                        </Link>
                      )}
                      <div className="my-1 border-t border-[#E9E3D9]" />
                      <button
                        onClick={() => { setProfileOpen(false); handleLogout(); }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={15} />
                        Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-[#77766F] hover:text-[#252923] hover:bg-[#F8F5EF] transition-colors"
                >
                  <User size={15} />
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold bg-[#254D3A] hover:bg-[#1E3D2D] text-white transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-lg text-[#77766F] hover:text-[#252923] hover:bg-[#F8F5EF] transition-colors"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-[#E9E3D9] py-3 space-y-1 animate-slide-down">
            {NAV_LINKS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  clsx(
                    'block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive ? 'bg-[#F8F5EF] text-[#254D3A] font-semibold' : 'text-[#77766F] hover:text-[#252923] hover:bg-[#F8F5EF]'
                  )
                }
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </NavLink>
            ))}
            {isLibrarian && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  clsx(
                    'block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive ? 'bg-[#254D3A] text-white' : 'text-[#C8754D] hover:text-[#252923] hover:bg-[#F8F5EF]'
                  )
                }
                onClick={() => setMenuOpen(false)}
              >
                Admin Panel
              </NavLink>
            )}
            {!firebaseUser && (
              <div className="pt-3 mt-2 border-t border-[#E9E3D9] flex gap-2">
                <Link
                  to="/login"
                  className="flex-1 text-center px-3 py-2 rounded-lg text-sm font-semibold border border-[#E9E3D9] text-[#252923] hover:bg-[#F8F5EF]"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="flex-1 text-center px-3 py-2 rounded-lg text-sm font-semibold bg-[#254D3A] text-white hover:bg-[#1E3D2D]"
                  onClick={() => setMenuOpen(false)}
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
