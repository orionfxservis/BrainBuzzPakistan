import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import {
  getDescriptivePathForRoute,
  getPageRouteForExtraPath,
  getSeoEntryByPath,
  normalizeRoutePath,
} from './data/seoCatalog';
import {
  pushAppPath,
  resolveCurrentAppPath,
  syncDocumentSeo,
} from './lib/router';
import { AboutPage } from './pages/AboutPage';
import { BoardsPage } from './pages/BoardsPage';
import { ClassPapersPage } from './pages/ClassPapersPage';
import { ClassesPage } from './pages/ClassesPage';
import { CssPrepPage } from './pages/CssPrepPage';
import { DailyChallengePage } from './pages/DailyChallengePage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { CodeOfConductPage, CookiesPolicyPage, DeleteAccountPage, PrivacyPolicyPage, TermsOfServicePage } from './pages/LegalPages';
import { LoginPage } from './pages/LoginPage';
import { ManagePage } from './pages/ManagePage';
import { McqsPage } from './pages/McqsPage';
import { MockTestsPage } from './pages/MockTestsPage';
import { NcciaPrepPage } from './pages/NcciaPrepPage';
import { ProfilePage } from './pages/ProfilePage';
import { QuizPage, type ActiveQuizConfig } from './pages/QuizPage';
import { SeoDetailPage } from './pages/SeoDetailPage';
import { StudyResourcesPage } from './pages/StudyResourcesPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { WhatsNewPage } from './pages/WhatsNewPage';
import type { AdminManageSection, PageRoute } from './types';

function BrainBuzzShell() {
  const [currentPath, setCurrentPath] = useState<string>(resolveCurrentAppPath);
  const [curtainKey, setCurtainKey] = useState(0);
  const [curtainActive, setCurtainActive] = useState(false);

  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizConfig | null>(null);
  const [mcqSearch, setMcqSearch] = useState('');
  const [mcqBoard, setMcqBoard] = useState('');
  const [mcqGrade, setMcqGrade] = useState('');
  const [mcqSubject, setMcqSubject] = useState('');
  const [adminManageSection, setAdminManageSection] = useState<AdminManageSection>('questions-mcqs');
  const [adminSectionTriggerKey, setAdminSectionTriggerKey] = useState(0);
  const [paymentBanner, setPaymentBanner] = useState<{
    status: 'success' | 'failed';
    provider: string;
    ref: string;
  } | null>(null);

  const seoEntry = useMemo(() => getSeoEntryByPath(currentPath), [currentPath]);

  const route: PageRoute = useMemo(() => {
    if (seoEntry?.route) return seoEntry.route;
    const extra = getPageRouteForExtraPath(currentPath);
    if (extra) return extra;
    if (seoEntry?.kind === 'class') return 'classes';
    if (seoEntry?.kind === 'board') return 'boards';
    if (seoEntry?.kind === 'subject') return 'subjects';
    if (seoEntry?.kind === 'study-sub') return seoEntry.slug === 'past-papers' ? 'papers' : 'study-resources';
    if (seoEntry?.kind === 'exam') return 'css-prep';
    return 'home';
  }, [currentPath, seoEntry]);

  const { t } = useLanguage();
  const { isAdmin } = useAuth();

  const isDetailSeoPage = Boolean(
    seoEntry &&
      (seoEntry.kind === 'class' ||
        seoEntry.kind === 'board' ||
        seoEntry.kind === 'subject' ||
        seoEntry.kind === 'study-sub' ||
        (seoEntry.kind === 'exam' && !seoEntry.route))
  );

  const isMainHomePage = route === 'home' && !isDetailSeoPage;
  const isLegalDocumentPage =
    route === 'privacy' ||
    route === 'terms' ||
    route === 'code-of-conduct' ||
    route === 'cookies';
  const hideContactSection =
    route === 'manage' ||
    route === 'dashboard' ||
    route === 'profile' ||
    route === 'admin-login' ||
    isLegalDocumentPage ||
    route === 'quiz' ||
    route === 'papers' ||
    route === 'about';
  const isAdminSectionRoute =
    isAdmin && (route === 'dashboard' || route === 'manage' || route === 'profile');
  const isAdminFooter =
    route === 'manage' ||
    route === 'admin-login' ||
    (isAdmin && (route === 'profile' || route === 'dashboard'));

  const compactFooterPageName = useMemo(() => {
    if (isDetailSeoPage && seoEntry) return seoEntry.h1;
    switch (route) {
      case 'classes':
        return t('Classes (9–12 & CAIE)', 'جماعتیں');
      case 'boards':
        return t('Education Boards', 'تعلیمی بورڈز');
      case 'subjects':
        return t('Subjects & Chapters', 'مضامین و ابواب');
      case 'mcqs':
        return t('MCQs Bank', 'MCQs بینک');
      case 'papers':
        return t('Past Papers', 'پرانے پرچے');
      case 'study-resources':
        return t('Study Resources', 'اسٹڈی نوٹس');
      case 'quiz':
        return t('Online Quiz', 'آن لائن کوئز');
      case 'mock':
        return t('Mock Tests', 'ماک ٹیسٹ');
      case 'css-prep':
        return t('CSS Prep', 'CSS تیاری');
      case 'nccia-prep':
        return t('NCCIA Prep', 'NCCIA تیاری');
      case 'daily-challenge':
        return t('Daily Challenge', 'ڈیلی چیلنج');
      case 'leaderboard':
        return t('Leaderboard', 'لیڈربورڈ');
      case 'whats-new':
        return t("What's New", 'نیا کیا ہے');
      case 'blog':
        return t('Blog & Announcements', 'بلاگ و اعلانات');
      case 'dashboard':
        return t('Student Dashboard', 'اسٹوڈنٹ ڈیش بورڈ');
      case 'profile':
        return t('Profile & Settings', 'پروفائل اور سیٹنگز');
      case 'login':
        return t('Sign In', 'سائن ان');
      case 'admin-login':
        return t('Admin Sign In', 'ایڈمن سائن ان');
      case 'about':
        return t('About Us', 'ہمارا تعارف');
      case 'privacy':
        return t('Privacy Policy', 'پرائیویسی پالیسی');
      case 'terms':
        return t('Terms of Service', 'سروس کی شرائط');
      case 'code-of-conduct':
        return t('Student Code of Conduct', 'طلباء کا ضابطہ اخلاق');
      case 'cookies':
        return t('Cookies Policy', 'کوکیز پالیسی');
      case 'delete-account':
        return t('Delete My Account', 'میرا اکاؤنٹ حذف کریں');
      default:
        return seoEntry?.h1 || '';
    }
  }, [isDetailSeoPage, route, seoEntry, t]);

  const scrollToContact = useCallback(() => {
    const el = document.getElementById('bb-contact-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const input = document.getElementById('contact-name');
      if (input instanceof HTMLInputElement) {
        setTimeout(() => input.focus({ preventScroll: true }), 450);
      }
    }
  }, []);

  // Keep document title, meta tags, canonical link, and JSON-LD schema synchronized
  useEffect(() => {
    syncDocumentSeo(currentPath);
  }, [currentPath]);

  // Normalize legacy hash URLs on first mount and capture payment gateway callback notices
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pStatus = params.get('payment_status');
    if (pStatus === 'success' || pStatus === 'failed') {
      const provider = (params.get('payment_provider') || 'Gateway').replace(/[^a-zA-Z0-9 ]/g, '').slice(0, 30);
      const ref = (params.get('payment_ref') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
      setPaymentBanner({ status: pStatus, provider, ref });
      params.delete('payment_status');
      params.delete('payment_provider');
      params.delete('payment_ref');
      params.delete('payment_amount');
      const nextQs = params.toString();
      const cleanUrl = `${window.location.pathname}${nextQs ? `?${nextQs}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', cleanUrl);
    }

    if (window.location.hash) {
      const resolved = resolveCurrentAppPath();
      pushAppPath(resolved, true);
      setCurrentPath(resolved);
      if (resolved === '/contact/') {
        setTimeout(scrollToContact, 200);
      }
    }
  }, [scrollToContact]);

  const navigateToPath = useCallback(
    (targetPath: string, preserveQuiz = false) => {
      const norm = normalizeRoutePath(targetPath);
      const isTargetAdminSection =
        isAdmin && (norm === '/dashboard/' || norm === '/manage/' || norm === '/profile/');
      if (norm === '/contact/') {
        pushAppPath('/contact/');
        if (!document.getElementById('bb-contact-section')) {
          if (isAdminSectionRoute) {
            setCurtainActive(false);
            setCurrentPath('/');
            setTimeout(() => {
              syncDocumentSeo('/contact/');
              scrollToContact();
            }, 60);
            return;
          }
          setCurtainKey((k) => k + 1);
          setCurtainActive(true);
          setTimeout(() => {
            setCurrentPath('/');
            setTimeout(() => {
              syncDocumentSeo('/contact/');
              scrollToContact();
            }, 120);
          }, 340);
          setTimeout(() => {
            setCurtainActive(false);
          }, 800);
        } else {
          syncDocumentSeo('/contact/');
          scrollToContact();
        }
        return;
      }
      if (!preserveQuiz && norm !== '/quiz/') {
        setActiveQuiz(null);
      }
      if (isAdminSectionRoute || isTargetAdminSection) {
        setCurtainActive(false);
        pushAppPath(norm);
        setCurrentPath(norm);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      setCurtainKey((k) => k + 1);
      setCurtainActive(true);
      pushAppPath(norm);
      setTimeout(() => {
        setCurrentPath(norm);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, 340);
      setTimeout(() => {
        setCurtainActive(false);
      }, 800);
    },
    [isAdmin, isAdminSectionRoute, scrollToContact]
  );

  const navigateWithCurtain = useCallback(
    (nextRoute: PageRoute, preserveQuiz = false) => {
      navigateToPath(getDescriptivePathForRoute(nextRoute), preserveQuiz);
    },
    [navigateToPath]
  );

  useEffect(() => {
    const onPopState = () => {
      const next = resolveCurrentAppPath();
      if (next === '/contact/') {
        if (!document.getElementById('bb-contact-section')) {
          setCurrentPath('/');
          setTimeout(() => {
            syncDocumentSeo('/contact/');
            scrollToContact();
          }, 120);
        } else {
          syncDocumentSeo('/contact/');
          scrollToContact();
        }
      } else {
        setCurrentPath(next);
      }
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, [scrollToContact]);

  useEffect(() => {
    if (isAdminSectionRoute) return;
    const nodes = document.querySelectorAll('#bb-main .a');
    nodes.forEach((el, idx) => {
      (el as HTMLElement).style.animationDelay = `${Math.min(idx, 12) * 65}ms`;
    });
  }, [currentPath, isAdminSectionRoute]);

  const handleStartQuiz = (config: ActiveQuizConfig) => {
    setActiveQuiz(config);
    if (route === 'quiz') {
      setCurtainKey((k) => k + 1);
      setCurtainActive(true);
      setTimeout(() => setCurtainActive(false), 780);
    } else {
      navigateWithCurtain('quiz', true);
    }
  };

  const handleSearchMcqs = (
    queryText: string,
    boardName?: string,
    gradeName?: string,
    subjectName?: string
  ) => {
    setMcqSearch(queryText);
    setMcqBoard(boardName || '');
    setMcqGrade(gradeName || '');
    setMcqSubject(subjectName || '');
    navigateWithCurtain('mcqs');
  };

  const handleOpenAdminSection = useCallback(
    (section: AdminManageSection) => {
      setAdminManageSection(section);
      setAdminSectionTriggerKey((k) => k + 1);
      if (route === 'manage') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        navigateWithCurtain('manage');
      }
    },
    [navigateWithCurtain, route]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {curtainActive && <div key={curtainKey} className="cur go" />}
      <Navbar
        currentRoute={route}
        activeAdminSection={route === 'manage' ? adminManageSection : undefined}
        variant={isLegalDocumentPage ? 'legal' : 'full'}
        onOpenAdminSection={handleOpenAdminSection}
        onNavigate={(r) => {
          if (r === 'mcqs') {
            setMcqSearch('');
            setMcqBoard('');
            setMcqGrade('');
            setMcqSubject('');
          }
          navigateWithCurtain(r);
        }}
      />

      <main
        id="bb-main"
        key={isAdminSectionRoute ? 'admin-workspace' : currentPath}
        className={`flex-1 ${isAdminSectionRoute ? 'bb-no-slide' : ''}`}
      >
        {paymentBanner && (
          <div className="w-full px-4 sm:px-6 lg:px-10 pt-5">
            <div
              className={`max-w-[900px] mx-auto p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-bold ${
                paymentBanner.status === 'success'
                  ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-500'
                  : 'border-rose-500/40 bg-rose-500/12 text-rose-500'
              }`}
            >
              <span>
                {paymentBanner.status === 'success'
                  ? t(
                      `✓ ${paymentBanner.provider} payment verified (Ref: ${paymentBanner.ref || 'Recorded'}). Your fee entry is in Finance for confirmation.`,
                      `✓ ${paymentBanner.provider} ادائیگی کی تصدیق ہو گئی (Ref: ${paymentBanner.ref || 'درج'})۔ آپ کی فیس فنانس ریکارڈ میں محفوظ ہے۔`
                    )
                  : t(
                      `✕ ${paymentBanner.provider} payment was cancelled or could not be verified (Ref: ${paymentBanner.ref || 'N/A'}). You can upload a deposit slip in your Dashboard.`,
                      `✕ ${paymentBanner.provider} ادائیگی منسوخ ہو گئی یا تصدیق نہ ہو سکی۔ آپ ڈیش بورڈ سے ڈپازٹ سلپ اپ لوڈ کر سکتے ہیں۔`
                    )}
              </span>
              <button
                type="button"
                onClick={() => setPaymentBanner(null)}
                className="px-2.5 py-1 rounded-lg bg-[var(--surface)] text-[var(--ink)] border border-[var(--ln)] cursor-pointer text-xs"
              >
                {t('Dismiss', 'بند کریں')}
              </button>
            </div>
          </div>
        )}
        {isDetailSeoPage && seoEntry ? (
          <SeoDetailPage
            entry={seoEntry}
            onOpenPath={(p) => navigateToPath(p)}
            onNavigate={(r) => navigateWithCurtain(r)}
            onStartQuiz={handleStartQuiz}
            onOpenMcqs={handleSearchMcqs}
          />
        ) : (
          <>
            {route === 'home' && (
              <HomePage
                onNavigate={(r) => navigateWithCurtain(r)}
                onOpenPath={(p) => navigateToPath(p)}
                onStartQuiz={handleStartQuiz}
                onSearchMcqs={handleSearchMcqs}
              />
            )}
            {route === 'classes' && (
              <ClassesPage
                onNavigate={(r) => navigateWithCurtain(r)}
                onOpenPath={(p) => navigateToPath(p)}
                onStartQuiz={handleStartQuiz}
                onOpenMcqs={handleSearchMcqs}
              />
            )}
            {route === 'boards' && (
              <BoardsPage
                onNavigate={(r) => navigateWithCurtain(r)}
                onOpenPath={(p) => navigateToPath(p)}
                onStartQuiz={handleStartQuiz}
                onOpenMcqs={handleSearchMcqs}
              />
            )}
            {route === 'subjects' && (
              <SubjectsPage
                onNavigate={(r) => navigateWithCurtain(r)}
                onOpenPath={(p) => navigateToPath(p)}
                onStartQuiz={handleStartQuiz}
                onOpenMcqs={handleSearchMcqs}
              />
            )}
            {route === 'mcqs' && (
              <McqsPage
                initialSearch={mcqSearch}
                initialBoard={mcqBoard}
                initialGrade={mcqGrade}
                initialSubject={mcqSubject}
                onStartQuiz={handleStartQuiz}
              />
            )}
            {route === 'papers' && <ClassPapersPage />}
            {route === 'study-resources' && (
              <StudyResourcesPage
                onNavigate={(r) => navigateWithCurtain(r)}
                onOpenPath={(p) => navigateToPath(p)}
              />
            )}
            {route === 'quiz' && (
              <QuizPage
                activeConfig={activeQuiz}
                onClearConfig={() => setActiveQuiz(null)}
                onStartQuiz={handleStartQuiz}
                onNavigate={(r) => navigateWithCurtain(r)}
              />
            )}
            {route === 'mock' && <MockTestsPage onStartQuiz={handleStartQuiz} />}
            {route === 'css-prep' && (
              <CssPrepPage
                onStartQuiz={handleStartQuiz}
                onNavigate={(r) => navigateWithCurtain(r)}
              />
            )}
            {route === 'nccia-prep' && (
              <NcciaPrepPage
                onStartQuiz={handleStartQuiz}
                onNavigate={(r) => navigateWithCurtain(r)}
              />
            )}
            {route === 'daily-challenge' && (
              <DailyChallengePage onNavigate={(r) => navigateWithCurtain(r)} />
            )}
            {route === 'leaderboard' && (
              <LeaderboardPage onNavigate={(r) => navigateWithCurtain(r)} />
            )}
            {(route === 'whats-new' || route === 'blog') && (
              <WhatsNewPage
                onStartQuiz={handleStartQuiz}
                onNavigate={(r) => navigateWithCurtain(r)}
              />
            )}
            {route === 'dashboard' && (
              <DashboardPage
                onNavigate={(r) => navigateWithCurtain(r)}
                onOpenAdminSection={handleOpenAdminSection}
              />
            )}
            {route === 'profile' && <ProfilePage onNavigate={(r) => navigateWithCurtain(r)} />}
            {route === 'manage' && (
              <ManagePage
                initialSection={adminManageSection}
                sectionTriggerKey={adminSectionTriggerKey}
                onSectionChange={setAdminManageSection}
              />
            )}
            {route === 'login' && <LoginPage onNavigate={(r) => navigateWithCurtain(r)} />}
            {route === 'admin-login' && (
              <LoginPage mode="admin" onNavigate={(r) => navigateWithCurtain(r)} />
            )}
            {route === 'about' && (
              <AboutPage
                onNavigate={(r) => navigateWithCurtain(r)}
                onNavigatePath={(p) => navigateToPath(p)}
              />
            )}
            {route === 'privacy' && <PrivacyPolicyPage onNavigate={(r) => navigateWithCurtain(r)} />}
            {route === 'terms' && <TermsOfServicePage onNavigate={(r) => navigateWithCurtain(r)} />}
            {route === 'code-of-conduct' && (
              <CodeOfConductPage onNavigate={(r) => navigateWithCurtain(r)} />
            )}
            {route === 'cookies' && (
              <CookiesPolicyPage onNavigate={(r) => navigateWithCurtain(r)} />
            )}
            {route === 'delete-account' && (
              <DeleteAccountPage onNavigate={(r) => navigateWithCurtain(r)} />
            )}
          </>
        )}
      </main>

      {!hideContactSection && <ContactSection />}

      <Footer
        variant={isAdminFooter ? 'admin' : isMainHomePage ? 'full' : 'compact'}
        pageName={isMainHomePage || isAdminFooter ? undefined : compactFooterPageName}
        onNavigate={(r) => {
          if (r === 'mcqs') {
            setMcqSearch('');
            setMcqBoard('');
            setMcqGrade('');
            setMcqSubject('');
          }
          navigateWithCurtain(r);
        }}
      />

      <CookieConsentBanner onNavigate={(r) => navigateWithCurtain(r)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <DataProvider>
              <BrainBuzzShell />
            </DataProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
