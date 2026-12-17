import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  ClipboardList,
  Languages,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Shield,
  Sun,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { getDescriptivePathForRoute } from '../data/seoCatalog';
import { assetUrl, toHref } from '../lib/router';
import type { AdminManageSection, PageRoute } from '../types';

interface NavbarProps {
  currentRoute: PageRoute;
  activeAdminSection?: AdminManageSection;
  onNavigate: (route: PageRoute) => void;
  onOpenAdminSection?: (section: AdminManageSection) => void;
  variant?: 'full' | 'legal';
}

interface NavItemDef {
  route: PageRoute;
  en: string;
  ur: string;
  tabletVisible?: boolean;
}

const PRIMARY_ITEMS: NavItemDef[] = [
  { route: 'mcqs', en: 'MCQs', ur: 'MCQs بینک', tabletVisible: true },
  { route: 'quiz', en: 'Quiz', ur: 'آن لائن کوئز', tabletVisible: true },
  { route: 'papers', en: 'Past Papers', ur: 'پرانے پرچے', tabletVisible: true },
  { route: 'css-prep', en: 'CSS Prep', ur: 'CSS تیاری' },
  { route: 'nccia-prep', en: 'NCCIA Prep', ur: 'NCCIA تیاری' },
  { route: 'whats-new', en: "What's New", ur: 'نیا کیا ہے' },
  { route: 'about', en: 'About Us', ur: 'ہمارا تعارف', tabletVisible: true },
  { route: 'contact', en: 'Contact Us', ur: 'رابطہ کریں', tabletVisible: true },
];

const EXPLORE_ITEMS: NavItemDef[] = [
  { route: 'classes', en: 'Classes', ur: 'جماعتیں' },
  { route: 'boards', en: 'Boards', ur: 'تعلیمی بورڈز' },
  { route: 'subjects', en: 'Subjects', ur: 'مضامین و ابواب' },
  { route: 'study-resources', en: 'Study Resources', ur: 'اسٹڈی نوٹس' },
  { route: 'daily-challenge', en: 'Daily Challenge', ur: 'ڈیلی چیلنج' },
  { route: 'leaderboard', en: 'Leaderboard', ur: 'لیڈربورڈ' },
  { route: 'blog', en: 'Blog', ur: 'بلاگ و اعلانات' },
];

const TABLET_OVERFLOW_ITEMS: NavItemDef[] = PRIMARY_ITEMS.filter((i) => !i.tabletVisible);

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  activeAdminSection,
  onNavigate,
  onOpenAdminSection,
  variant = 'full',
}) => {
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const { user, profile, isAdmin, isTeacherOrAdmin, logout } = useAuth();
  const isInAdminSection =
    isAdmin &&
    (currentRoute === 'dashboard' || currentRoute === 'manage' || currentRoute === 'profile');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const exploreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
      if (exploreRef.current && !exploreRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleNav = (route: PageRoute) => {
    setMobileOpen(false);
    setAccountOpen(false);
    setExploreOpen(false);
    onNavigate(route);
  };

  const handleAdminSection = (section: AdminManageSection) => {
    setMobileOpen(false);
    setAccountOpen(false);
    setExploreOpen(false);
    if (onOpenAdminSection) {
      onOpenAdminSection(section);
    } else {
      onNavigate('manage');
    }
  };

  const isExploreActive = EXPLORE_ITEMS.some((item) => item.route === currentRoute);

  if (variant === 'legal') {
    return (
      <header
        className="sticky top-0 z-40 border-b border-[var(--ln)] backdrop-blur-md"
        style={{ backgroundColor: 'var(--nav-bg)' }}
      >
        <div className="max-w-[1120px] mx-auto px-[18px] h-16 flex items-center justify-between gap-3">
          <a
            href={toHref('/')}
            onClick={(e) => {
              e.preventDefault();
              handleNav('home');
            }}
            aria-label="BrainBuzzPakistan Home"
            className="inline-flex items-center gap-2.5 no-underline text-[var(--ink)] font-extrabold text-[18px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="bg-white border border-[var(--ln)] rounded-[10px] px-[5px] py-[3px] inline-flex items-center justify-center shrink-0">
              <img
                src={assetUrl('assets/aistudio/BrainBuzz_Pakistan__Learn_Smart__Achieve_Higher_74bd94c8.png')}
                alt="BrainBuzzPakistan"
                className="h-7 w-auto block object-contain"
              />
            </span>
            <span>BrainBuzzPakistan</span>
          </a>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={t('Switch to Urdu', 'انگریزی زبان منتخب کریں')}
              title={t('Switch to Urdu (RTL)', 'Switch to English (LTR)')}
              className="h-9 px-3 rounded-full border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all hover:border-[var(--te)] hover:-translate-y-0.5 whitespace-nowrap"
            >
              <Languages className="w-3.5 h-3.5 text-[var(--te)]" />
              <span>{lang === 'ur' ? 'Eng' : 'Urdu'}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? t('Switch to light mode', 'لائٹ موڈ فعال کریں')
                  : t('Switch to dark mode', 'ڈارک موڈ فعال کریں')
              }
              title={theme === 'dark' ? t('Light mode', 'لائٹ موڈ') : t('Dark mode', 'ڈارک موڈ')}
              className="h-9 px-3.5 rounded-full border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all hover:border-[var(--co)] hover:-translate-y-0.5 whitespace-nowrap"
            >
              {theme === 'dark' ? t('☀ Light', '☀ لائٹ') : t('☾ Dark', '☾ ڈارک')}
            </button>
            <a
              href={toHref('/')}
              onClick={(e) => {
                e.preventDefault();
                handleNav('home');
              }}
              className="h-9 px-3.5 rounded-full border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] text-[13px] font-bold no-underline inline-flex items-center gap-1.5 cursor-pointer transition-all hover:border-[var(--co)] hover:-translate-y-0.5 whitespace-nowrap"
            >
              {t('← Home', '← ہوم')}
            </a>
          </div>
        </div>
      </header>
    );
  }

  return (
    <nav
      className="sticky top-0 z-40 border-b border-[var(--ln)] backdrop-blur-md"
      style={{ backgroundColor: 'var(--nav-bg)' }}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Zone 1: Brand Mark */}
        <a
          href={toHref('/')}
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          aria-label="BrainBuzzPakistan Home"
          className="font-extrabold text-base sm:text-lg xl:text-[21px] flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer no-underline text-[var(--ink)] p-0"
        >
          <span className="bg-white rounded-lg p-0.5 border border-[var(--ln)] shadow-sm inline-flex items-center justify-center shrink-0">
            <img
              src={assetUrl('assets/aistudio/BrainBuzz_Pakistan__Learn_Smart__Achieve_Higher_74bd94c8.png')}
              alt="BrainBuzzPakistan"
              className="h-7 w-auto object-contain block"
            />
          </span>
          <span>BrainBuzzPakistan</span>
        </a>

        {/* Zone 2: Desktop (xl) + Tablet (md–lg) Single-Row Navigation */}
        {isInAdminSection ? (
          <div className="hidden md:flex items-center gap-1 min-w-0 overflow-x-auto">
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[13px] xl:text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border-0 ${
                currentRoute === 'dashboard'
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-transparent text-[var(--mut)] hover:text-[var(--co)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
              <span>{t('Dashboard', 'ڈیش بورڈ')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleAdminSection('questions-mcqs')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[13px] xl:text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border-0 ${
                currentRoute === 'manage' &&
                (activeAdminSection === 'questions-mcqs' ||
                  activeAdminSection === 'questions-quiz' ||
                  activeAdminSection === 'questions-exams')
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-transparent text-[var(--mut)] hover:text-[var(--co)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5 shrink-0" />
              <span>{t('Questions Bank', 'سوالات کا سیکشن')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleAdminSection('users')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[13px] xl:text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border-0 ${
                currentRoute === 'manage' && activeAdminSection === 'users'
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-transparent text-[var(--mut)] hover:text-[var(--co)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>{t('Manage Users', 'صارفین کا انتظام')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleAdminSection('finance')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[13px] xl:text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border-0 ${
                currentRoute === 'manage' && activeAdminSection === 'finance'
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-transparent text-[var(--mut)] hover:text-[var(--co)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              <Wallet className="w-3.5 h-3.5 shrink-0" />
              <span>{t('Manage Finance', 'مالیاتی انتظام')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleAdminSection('reports')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[13px] xl:text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border-0 ${
                currentRoute === 'manage' && activeAdminSection === 'reports'
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-transparent text-[var(--mut)] hover:text-[var(--co)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 shrink-0" />
              <span>{t('Reports', 'رپورٹس')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleAdminSection('papers')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[13px] xl:text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border-0 ${
                currentRoute === 'manage' &&
                (activeAdminSection === 'papers' ||
                  activeAdminSection === 'resources' ||
                  activeAdminSection === 'blog' ||
                  activeAdminSection === 'grading' ||
                  activeAdminSection === 'inbox')
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-transparent text-[var(--mut)] hover:text-[var(--co)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span>{t('Papers & Content', 'پرچے اور مواد')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('profile')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[13px] xl:text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border-0 ${
                currentRoute === 'profile'
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-transparent text-[var(--mut)] hover:text-[var(--co)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>{t('Profile & Language', 'پروفائل اور زبان')}</span>
            </button>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-0.5 xl:gap-1 min-w-0">
            {PRIMARY_ITEMS.map((item) => {
              const active = currentRoute === item.route;
              const visibilityClass = item.tabletVisible ? 'inline-flex' : 'hidden xl:inline-flex';
              return (
                <a
                  key={item.route}
                  href={toHref(getDescriptivePathForRoute(item.route))}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.route);
                  }}
                  className={`${visibilityClass} items-center px-2 xl:px-2.5 py-1.5 rounded-full text-[13px] xl:text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer no-underline ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-transparent text-[var(--mut)] hover:text-[var(--co)] hover:bg-[var(--surface-soft)] hover:-translate-y-0.5'
                  }`}
                >
                  {t(item.en, item.ur)}
                </a>
              );
            })}

            <div className="relative" ref={exploreRef}>
              <button
                type="button"
                onClick={() => setExploreOpen((o) => !o)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[13px] xl:text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border-0 ${
                  isExploreActive
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-transparent text-[var(--te)] hover:bg-[var(--surface-soft)]'
                }`}
              >
                <span>{t('Explore', 'مزید سیکشن')}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {exploreOpen && (
                <div className="absolute end-0 mt-2 w-52 rounded-2xl border border-[var(--ln)] bg-[var(--surface)] shadow-xl p-1.5 z-50 space-y-1">
                  {EXPLORE_ITEMS.map((item) => (
                    <a
                      key={item.route}
                      href={toHref(getDescriptivePathForRoute(item.route))}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.route);
                      }}
                      className={`block w-full text-start px-3 py-2 rounded-xl text-sm font-semibold no-underline cursor-pointer ${
                        currentRoute === item.route
                          ? 'bg-[var(--surface-soft)] text-[var(--co)] font-bold'
                          : 'bg-transparent text-[var(--ink)] hover:bg-[var(--surface-soft)]'
                      }`}
                    >
                      {t(item.en, item.ur)}
                    </a>
                  ))}

                  {/* Tablet-only overflow links so md/lg remains single-row without hiding routes */}
                  <div className="xl:hidden border-t border-[var(--ln)] pt-1 mt-1 space-y-1">
                    {TABLET_OVERFLOW_ITEMS.map((item) => (
                      <a
                        key={item.route}
                        href={toHref(getDescriptivePathForRoute(item.route))}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNav(item.route);
                        }}
                        className={`block w-full text-start px-3 py-2 rounded-xl text-sm font-semibold no-underline cursor-pointer ${
                          currentRoute === item.route
                            ? 'bg-[var(--surface-soft)] text-[var(--co)] font-bold'
                            : 'bg-transparent text-[var(--ink)] hover:bg-[var(--surface-soft)]'
                        }`}
                      >
                        {t(item.en, item.ur)}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Zone 3: Language Switch, Theme Switch & Account Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={toggleLang}
            aria-label={t('Switch to Urdu', 'انگریزی زبان منتخب کریں')}
            title={t('Switch to Urdu (RTL)', 'Switch to English (LTR)')}
            className="h-9 px-2.5 rounded-full flex items-center gap-1 border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] text-xs font-extrabold hover:border-[var(--te)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Languages className="w-3.5 h-3.5 text-[var(--te)]" />
            <span>{lang === 'ur' ? 'Eng' : 'Urdu'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark'
                ? t('Switch to light mode', 'لائٹ موڈ فعال کریں')
                : t('Switch to dark mode', 'ڈارک موڈ فعال کریں')
            }
            title={theme === 'dark' ? t('Light mode', 'لائٹ موڈ') : t('Dark mode', 'ڈارک موڈ')}
            className="w-9 h-9 rounded-full flex items-center justify-center border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[var(--su)]" />
            ) : (
              <Moon className="w-4 h-4 text-[var(--sk)]" />
            )}
          </button>

          {user && profile ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((o) => !o)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  currentRoute === 'dashboard' || currentRoute === 'profile' || currentRoute === 'manage'
                    ? 'border-[var(--co)] bg-[var(--co)] text-white'
                    : 'border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)]'
                }`}
              >
                <span className="max-w-[78px] truncate">
                  {isAdmin ? t('Admin', 'ایڈمن') : profile.displayName.split(' ')[0]}
                </span>
                <ChevronDown className="w-4 h-4 shrink-0" />
              </button>

              {accountOpen && (
                <div className="absolute end-0 mt-2 w-60 rounded-2xl border border-[var(--ln)] bg-[var(--surface)] shadow-xl p-1.5 z-50 space-y-1">
                  {!isInAdminSection && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleNav('dashboard')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-start bg-transparent border-0 text-[var(--ink)] hover:bg-[var(--surface-soft)] cursor-pointer"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[var(--te)] shrink-0" />
                        <span>
                          {isAdmin
                            ? t('Dashboard', 'ڈیش بورڈ')
                            : t('Dashboard & Bookmarks', 'ڈیش بورڈ اور بُک مارکس')}
                        </span>
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleAdminSection('questions-mcqs')}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-start bg-transparent border-0 text-[var(--ink)] hover:bg-[var(--surface-soft)] cursor-pointer"
                          >
                            <ClipboardList className="w-4 h-4 text-[var(--co)] shrink-0" />
                            <span>{t('Questions Bank', 'سوالات کا سیکشن')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAdminSection('users')}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-start bg-transparent border-0 text-[var(--ink)] hover:bg-[var(--surface-soft)] cursor-pointer"
                          >
                            <Users className="w-4 h-4 text-[var(--sk)] shrink-0" />
                            <span>{t('Manage Users', 'صارفین کا انتظام')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAdminSection('finance')}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-start bg-transparent border-0 text-[var(--ink)] hover:bg-[var(--surface-soft)] cursor-pointer"
                          >
                            <Wallet className="w-4 h-4 text-[var(--te)] shrink-0" />
                            <span>{t('Manage Finance', 'مالیاتی انتظام')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAdminSection('reports')}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-start bg-transparent border-0 text-[var(--ink)] hover:bg-[var(--surface-soft)] cursor-pointer"
                          >
                            <BarChart3 className="w-4 h-4 text-[var(--co)] shrink-0" />
                            <span>{t('Reports', 'رپورٹس')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAdminSection('papers')}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-start bg-transparent border-0 text-[var(--ink)] hover:bg-[var(--surface-soft)] cursor-pointer"
                          >
                            <Shield className="w-4 h-4 text-[var(--mut)] shrink-0" />
                            <span>{t('Papers & Content', 'پرچے اور مواد')}</span>
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleNav('profile')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-start bg-transparent border-0 text-[var(--ink)] hover:bg-[var(--surface-soft)] cursor-pointer"
                      >
                        <User className="w-4 h-4 text-[var(--sk)] shrink-0" />
                        <span>{t('Profile & Language', 'پروفائل اور زبان')}</span>
                      </button>
                      {isTeacherOrAdmin && !isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleNav('manage')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-start bg-transparent border-0 text-[var(--ink)] hover:bg-[var(--surface-soft)] cursor-pointer"
                        >
                          <Shield className="w-4 h-4 text-[var(--co)] shrink-0" />
                          <span>{t('Teacher Console', 'ٹیچر کنسول')}</span>
                        </button>
                      )}
                      <div className="border-t border-[var(--ln)] my-1" />
                    </>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      setAccountOpen(false);
                      await logout();
                      handleNav('home');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-start bg-transparent border-0 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>{t('Sign Out', 'لاگ آؤٹ')}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button type="button" onClick={() => handleNav('login')} className="bb-btn sm">
              <LogIn className="w-4 h-4" />
              <span>{t('Sign In', 'سائن ان')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={t('Toggle navigation menu', 'نیویگیشن مینو کھولیں')}
            className="md:hidden w-9 h-9 rounded-full flex items-center justify-center border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--ln)] bg-[var(--surface)] px-4 py-3.5 space-y-3">
          <div className="flex flex-wrap gap-2">
            {isInAdminSection ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('dashboard')}
                  className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border-0 cursor-pointer ${
                    currentRoute === 'dashboard'
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--surface-soft)] text-[var(--te)]'
                  }`}
                >
                  {t('Dashboard', 'ڈیش بورڈ')}
                </button>
                <button
                  type="button"
                  onClick={() => handleAdminSection('questions-mcqs')}
                  className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border-0 cursor-pointer ${
                    currentRoute === 'manage' &&
                    (activeAdminSection === 'questions-mcqs' ||
                      activeAdminSection === 'questions-quiz' ||
                      activeAdminSection === 'questions-exams')
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--surface-soft)] text-[var(--co)]'
                  }`}
                >
                  {t('Questions Bank', 'سوالات کا سیکشن')}
                </button>
                <button
                  type="button"
                  onClick={() => handleAdminSection('users')}
                  className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border-0 cursor-pointer ${
                    currentRoute === 'manage' && activeAdminSection === 'users'
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--surface-soft)] text-[var(--ink)]'
                  }`}
                >
                  {t('Manage Users', 'صارفین کا انتظام')}
                </button>
                <button
                  type="button"
                  onClick={() => handleAdminSection('finance')}
                  className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border-0 cursor-pointer ${
                    currentRoute === 'manage' && activeAdminSection === 'finance'
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--surface-soft)] text-[var(--te)]'
                  }`}
                >
                  {t('Manage Finance', 'مالیاتی انتظام')}
                </button>
                <button
                  type="button"
                  onClick={() => handleAdminSection('reports')}
                  className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border-0 cursor-pointer ${
                    currentRoute === 'manage' && activeAdminSection === 'reports'
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--surface-soft)] text-[var(--co)]'
                  }`}
                >
                  {t('Reports', 'رپورٹس')}
                </button>
                <button
                  type="button"
                  onClick={() => handleAdminSection('papers')}
                  className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border-0 cursor-pointer ${
                    currentRoute === 'manage' &&
                    (activeAdminSection === 'papers' ||
                      activeAdminSection === 'resources' ||
                      activeAdminSection === 'blog' ||
                      activeAdminSection === 'grading' ||
                      activeAdminSection === 'inbox')
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--surface-soft)] text-[var(--ink)]'
                  }`}
                >
                  {t('Papers & Content', 'پرچے اور مواد')}
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('profile')}
                  className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border-0 cursor-pointer ${
                    currentRoute === 'profile'
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--surface-soft)] text-[var(--sk)]'
                  }`}
                >
                  {t('Profile & Language', 'پروفائل اور زبان')}
                </button>
              </>
            ) : (
              <>
                {[...PRIMARY_ITEMS, ...EXPLORE_ITEMS].map((item) => {
                  const active = currentRoute === item.route;
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => handleNav(item.route)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer border-0 ${
                        active
                          ? 'bg-[var(--ink)] text-[var(--bg)]'
                          : 'bg-[var(--surface-soft)] text-[var(--ink)]'
                      }`}
                    >
                      {t(item.en, item.ur)}
                    </button>
                  );
                })}
                {user && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNav('dashboard')}
                      className="min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold bg-[var(--surface-soft)] text-[var(--te)] border-0 cursor-pointer"
                    >
                      {isAdmin ? t('Dashboard', 'ڈیش بورڈ') : t('Student Account', 'اسٹوڈنٹ اکاؤنٹ')}
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleAdminSection('questions-mcqs')}
                          className="min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold bg-[var(--surface-soft)] text-[var(--co)] border-0 cursor-pointer"
                        >
                          {t('Questions', 'سوالات')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdminSection('users')}
                          className="min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold bg-[var(--surface-soft)] text-[var(--ink)] border-0 cursor-pointer"
                        >
                          {t('Manage Users', 'صارفین')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdminSection('finance')}
                          className="min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold bg-[var(--surface-soft)] text-[var(--te)] border-0 cursor-pointer"
                        >
                          {t('Manage Finance', 'مالیات')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdminSection('reports')}
                          className="min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold bg-[var(--surface-soft)] text-[var(--co)] border-0 cursor-pointer"
                        >
                          {t('Reports', 'رپورٹس')}
                        </button>
                      </>
                    )}
                    {isTeacherOrAdmin && !isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleNav('manage')}
                        className="min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold bg-[var(--surface-soft)] text-[var(--co)] border-0 cursor-pointer"
                      >
                        {t('Teacher Console', 'ٹیچر کنسول')}
                      </button>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
