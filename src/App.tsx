import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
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
import type { PageRoute } from './types';

function BrainBuzzShell() {
  const [currentPath, setCurrentPath] = useState<string>(resolveCurrentAppPath);
  const [curtainKey, setCurtainKey] = useState(0);
  const [curtainActive, setCurtainActive] = useState(false);

  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizConfig | null>(null);
  const [mcqSearch, setMcqSearch] = useState('');
  const [mcqBoard, setMcqBoard] = useState('');
  const [mcqGrade, setMcqGrade] = useState('');
  const [mcqSubject, setMcqSubject] = useState('');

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
    isLegalDocumentPage ||
    route === 'quiz' ||
    route === 'papers' ||
    route === 'about';
  const hideFooter = route === 'manage';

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

  // Normalize legacy hash URLs on first mount to clean descriptive URLs
  useEffect(() => {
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
      if (norm === '/contact/') {
        pushAppPath('/contact/');
        if (!document.getElementById('bb-contact-section')) {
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
    [scrollToContact]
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
    const nodes = document.querySelectorAll('#bb-main .a');
    nodes.forEach((el, idx) => {
      (el as HTMLElement).style.animationDelay = `${Math.min(idx, 12) * 65}ms`;
    });
  }, [currentPath]);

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

  return (
    <div className="min-h-screen flex flex-col">
      {curtainActive && <div key={curtainKey} className="cur go" />}
      <Navbar
        currentRoute={route}
        variant={isLegalDocumentPage ? 'legal' : 'full'}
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

      <main id="bb-main" key={currentPath} className="flex-1">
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
            {route === 'dashboard' && <DashboardPage onNavigate={(r) => navigateWithCurtain(r)} />}
            {route === 'profile' && <ProfilePage onNavigate={(r) => navigateWithCurtain(r)} />}
            {route === 'manage' && <ManagePage />}
            {route === 'login' && <LoginPage onNavigate={(r) => navigateWithCurtain(r)} />}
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

      {!hideFooter && (
        <Footer
          variant={isMainHomePage ? 'full' : 'compact'}
          pageName={isMainHomePage ? undefined : compactFooterPageName}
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
      )}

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
