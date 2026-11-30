import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Copy, ArrowLeftRight,
  ClipboardList, Upload, FileText, ChevronRight, Library, Menu, X, LogOut,
} from 'lucide-react';
import { clsx } from 'clsx';
import { authService } from '../../services/authService';
import toast from 'react-hot-toast';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/books', label: 'Books', icon: BookOpen },
  { to: '/admin/copies', label: 'Book Copies', icon: Copy },
  { to: '/admin/reservations', label: 'Reservations', icon: ClipboardList },
  { to: '/admin/loans', label: 'Loans', icon: ArrowLeftRight },
  { to: '/admin/import', label: 'CSV Import', icon: Upload },
  { to: '/admin/audit', label: 'Audit Logs', icon: FileText },
];

export function AdminSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate('/');
      toast.success('Logged out successfully');
    } catch {
      toast.error('Failed to log out');
    }
  };

  const navContent = (
    <div className="p-4 flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center gap-2.5 mb-6 px-2.5 pt-1">
          <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
            <Library size={16} className="text-[#26C6DA]" />
          </div>
          <div>
            <span className="text-sm font-bold text-white font-display block leading-tight">
              Admin Panel
            </span>
            <span className="text-[11px] text-indigo-200/75">Librarian Workspace</span>
          </div>
        </div>

        <nav className="space-y-1" aria-label="Admin navigation">
          {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group',
                  isActive
                    ? 'bg-[#4657E8] text-white shadow-glow'
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} className={clsx(!isActive && 'text-indigo-300 group-hover:text-white')} />
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRight size={14} />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="pt-4 mt-6 border-t border-white/10">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:text-white hover:bg-rose-500/20 transition-colors"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  void location;

  return (
    <>
      {/* Mobile toggle button */}
      <button
        id="admin-sidebar-toggle"
        className="fixed bottom-4 left-4 z-50 lg:hidden btn-primary !px-3.5 !py-3.5 rounded-full shadow-glow-lg"
        onClick={() => setMobileOpen((o) => !o)}
        aria-label={mobileOpen ? 'Close admin menu' : 'Open admin menu'}
        aria-expanded={mobileOpen}
        aria-controls="admin-sidebar-drawer"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile overlay backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#171B4D]/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <aside
        id="admin-sidebar-drawer"
        className={clsx(
          'fixed inset-y-0 left-0 z-40 w-64 bg-[#171B4D] border-r border-white/10 pt-16 transition-transform duration-300 lg:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Admin sidebar"
        role="complementary"
      >
        {navContent}
      </aside>

      {/* Desktop sidebar */}
      <aside
        className="hidden lg:block w-64 flex-shrink-0 bg-[#171B4D] border-r border-white/10 min-h-[calc(100vh-4rem)]"
        aria-label="Admin sidebar"
        role="complementary"
      >
        {navContent}
      </aside>
    </>
  );
}
