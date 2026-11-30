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
    <header className="sticky top-0 z-40 w-full bg-[#171B4D]/95 backdrop-blur-md border-b border-white/10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group flex-shrink-0"
            aria-label="NEXTGEN LIBRARY home"
          >
            <div className="w-9 h-9 bg-gradient-to-br from-[#4657E8] to-[#26C6DA] rounded-xl flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform">
              <BookOpen size={18} className="text-white" />
            </div>
            <span className="font-display font-bold tracking-tight text-white text-base sm:text-lg">
              NEXTGEN <span className="text-[#26C6DA]">LIBRARY</span>
            </span>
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
                    'px-3.5 py-2 rounded-xl text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'text-indigo-200 hover:text-white hover:bg-white/10'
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
                    'px-3.5 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5',
                    isActive
                      ? 'bg-[#4657E8] text-white'
                      : 'text-[#26C6DA] hover:text-white hover:bg-white/10'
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
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/10 transition-colors group"
                  aria-haspopup="true"
                  aria-expanded={profileOpen}
                >
                  <div className="w-8 h-8 rounded-full bg-[#4657E8] border border-white/20 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">
                      {(appUser?.displayName ?? firebaseUser.displayName ?? 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-indigo-100 group-hover:text-white hidden sm:block max-w-[130px] truncate">
                    {appUser?.displayName ?? firebaseUser.displayName ?? 'User'}
                  </span>
                  <ChevronDown size={14} className={clsx('text-indigo-300 transition-transform', profileOpen && 'rotate-180')} />
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-glass z-20 py-1.5 animate-slide-down">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#72758C]">Signed in as</p>
                        <p className="text-sm font-semibold text-[#171A2E] truncate">{firebaseUser.email}</p>
                      </div>
                      <Link
                        to="/dashboard"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#171A2E] hover:bg-[#EEF0FF] hover:text-[#4657E8] transition-colors"
                        onClick={() => setProfileOpen(false)}
                      >
                        <LayoutDashboard size={15} />
                        Dashboard
                      </Link>
                      {isLibrarian && (
                        <Link
                          to="/admin"
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#171A2E] hover:bg-[#EEF0FF] hover:text-[#4657E8] transition-colors"
                          onClick={() => setProfileOpen(false)}
                        >
                          <Library size={15} />
                          Admin Panel
                        </Link>
                      )}
                      <div className="my-1 border-t border-slate-100" />
                      <button
                        onClick={() => { setProfileOpen(false); handleLogout(); }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-[#EF5365] hover:bg-rose-50 transition-colors"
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
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-indigo-100 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <User size={15} />
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-semibold bg-[#4657E8] hover:bg-[#3846D4] text-white shadow-glow transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-xl text-indigo-100 hover:text-white hover:bg-white/10 transition-colors"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-white/10 py-3 space-y-1 animate-slide-down">
            {NAV_LINKS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  clsx(
                    'block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isActive ? 'bg-white/15 text-white' : 'text-indigo-200 hover:text-white hover:bg-white/10'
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
                    'block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isActive ? 'bg-[#4657E8] text-white' : 'text-[#26C6DA] hover:text-white hover:bg-white/10'
                  )
                }
                onClick={() => setMenuOpen(false)}
              >
                Admin Panel
              </NavLink>
            )}
            {!firebaseUser && (
              <div className="pt-3 mt-2 border-t border-white/10 flex gap-2">
                <Link
                  to="/login"
                  className="flex-1 text-center px-3 py-2 rounded-xl text-sm font-semibold bg-white/10 text-white hover:bg-white/20"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="flex-1 text-center px-3 py-2 rounded-xl text-sm font-semibold bg-[#4657E8] text-white hover:bg-[#3846D4]"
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
