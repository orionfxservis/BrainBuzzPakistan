import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LayoutDashboard, LogIn, LogOut, Menu, Moon, Shield, Sun, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { PageRoute } from '../types';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const MENU_ITEMS: Array<{ route: PageRoute; label: string }> = [
  { route: 'mcqs', label: 'MCQs' },
  { route: 'quiz', label: 'Quiz' },
  { route: 'papers', label: 'Past Papers' },
  { route: 'css-prep', label: 'CSS Prep' },
  { route: 'nccia-prep', label: 'NCCIA Prep' },
  { route: 'whats-new', label: "What's New" },
  { route: 'about', label: 'About Us' },
  { route: 'contact', label: 'Contact Us' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, onNavigate }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, profile, isTeacherOrAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleNav = (route: PageRoute) => {
    setMobileOpen(false);
    setAccountOpen(false);
    onNavigate(route);
  };

  return (
    <nav
      className="sticky top-0 z-40 border-b border-[var(--ln)] backdrop-blur-md"
      style={{ backgroundColor: 'var(--nav-bg)' }}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Mark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-extrabold text-xl sm:text-[22px] flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer bg-transparent border-0 text-[var(--ink)]"
        >
          <span className="logo-badge text-base" aria-hidden="true">
            🐝
          </span>
          <span>BrainBuzzPakistan</span>
        </button>

        {/* Zone 2: Primary Menu Links */}
        <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
          {MENU_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`px-2.5 xl:px-3 py-1.5 rounded-full text-[13.5px] xl:text-[14.5px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border-0 ${
                  active
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-transparent text-[var(--mut)] hover:text-[var(--co)] hover:bg-[var(--surface-soft)] hover:-translate-y-0.5'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Zone 3: Theme Switch & Account Menu */}
        <div className="flex items-center gap-2 shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="w-10 h-10 rounded-full flex items-center justify-center border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[var(--su)]" /> : <Moon className="w-4 h-4 text-[var(--sk)]" />}
          </button>

          {user && profile ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((o) => !o)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  currentRoute === 'dashboard' || currentRoute === 'profile' || currentRoute === 'manage'
                    ? 'border-[var(--co)] bg-[var(--co)] text-white'
                    : 'border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)]'
                }`}
              >
                <span className="max-w-[96px] truncate">{profile.displayName.split(' ')[0]}</span>
                <ChevronDown className="w-4 h-4 shrink-0" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[var(--ln)] bg-[var(--surface)] shadow-xl p-1.5 z-50 space-y-1">
                  <button
                    type="button"
                    onClick={() => handleNav('dashboard')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left bg-transparent border-0 text-[var(--ink)] hover:bg-[var(--surface-soft)] cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[var(--te)]" />
                    <span>Dashboard &amp; Analytics</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('profile')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left bg-transparent border-0 text-[var(--ink)] hover:bg-[var(--surface-soft)] cursor-pointer"
                  >
                    <User className="w-4 h-4 text-[var(--sk)]" />
                    <span>Profile &amp; Parent Alerts</span>
                  </button>
                  {isTeacherOrAdmin && (
                    <button
                      type="button"
                      onClick={() => handleNav('manage')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left bg-transparent border-0 text-[var(--ink)] hover:bg-[var(--surface-soft)] cursor-pointer"
                    >
                      <Shield className="w-4 h-4 text-[var(--co)]" />
                      <span>{profile.role === 'admin' ? 'Admin Studio' : 'Teacher Studio'}</span>
                    </button>
                  )}
                  <div className="border-t border-[var(--ln)] my-1" />
                  <button
                    type="button"
                    onClick={async () => {
                      setAccountOpen(false);
                      await logout();
                      handleNav('home');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left bg-transparent border-0 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button type="button" onClick={() => handleNav('login')} className="bb-btn sm">
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--ln)] bg-[var(--surface)] px-4 py-3 flex flex-wrap gap-2">
          {MENU_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-colors cursor-pointer border-0 ${
                  active
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-[var(--surface-soft)] text-[var(--ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {user && (
            <>
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="px-4 py-2 rounded-full text-sm font-bold bg-[var(--surface-soft)] text-[var(--te)] border-0 cursor-pointer"
              >
                Dashboard
              </button>
              {isTeacherOrAdmin && (
                <button
                  type="button"
                  onClick={() => handleNav('manage')}
                  className="px-4 py-2 rounded-full text-sm font-bold bg-[var(--surface-soft)] text-[var(--co)] border-0 cursor-pointer"
                >
                  {profile?.role === 'admin' ? 'Admin' : 'Teacher'}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </nav>
  );
};
