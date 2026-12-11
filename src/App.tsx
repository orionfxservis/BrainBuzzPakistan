import React, { useCallback, useEffect, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { AboutPage } from './pages/AboutPage';
import { BoardsPage } from './pages/BoardsPage';
import { ClassPapersPage } from './pages/ClassPapersPage';
import { ClassesPage } from './pages/ClassesPage';
import { CssPrepPage } from './pages/CssPrepPage';
import { DailyChallengePage } from './pages/DailyChallengePage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { DeleteAccountPage, PrivacyPolicyPage, TermsOfServicePage } from './pages/LegalPages';
import { LoginPage } from './pages/LoginPage';
import { ManagePage } from './pages/ManagePage';
import { McqsPage } from './pages/McqsPage';
import { MockTestsPage } from './pages/MockTestsPage';
import { NcciaPrepPage } from './pages/NcciaPrepPage';
import { ProfilePage } from './pages/ProfilePage';
import { QuizPage, type ActiveQuizConfig } from './pages/QuizPage';
import { StudyResourcesPage } from './pages/StudyResourcesPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { WhatsNewPage } from './pages/WhatsNewPage';
import type { PageRoute } from './types';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'classes',
  'boards',
  'subjects',
  'mcqs',
  'papers',
  'study-resources',
  'quiz',
  'mock',
  'css-prep',
  'nccia-prep',
  'daily-challenge',
  'leaderboard',
  'whats-new',
  'blog',
  'dashboard',
  'profile',
  'manage',
  'login',
  'privacy',
  'terms',
  'delete-account',
  'about',
  'contact',
];

function getRouteFromHash(): PageRoute {
  const raw = window.location.hash.replace('#', '') as PageRoute;
  return VALID_ROUTES.includes(raw) ? raw : 'home';
}

function BrainBuzzShell() {
  const [route, setRoute] = useState<PageRoute>(getRouteFromHash);
  const [curtainKey, setCurtainKey] = useState(0);
  const [curtainActive, setCurtainActive] = useState(false);

  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizConfig | null>(null);
  const [mcqSearch, setMcqSearch] = useState('');
  const [mcqBoard, setMcqBoard] = useState('');
  const [mcqGrade, setMcqGrade] = useState('');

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

  const navigateWithCurtain = useCallback(
    (nextRoute: PageRoute, preserveQuiz = false) => {
      if (nextRoute === 'contact') {
        scrollToContact();
        return;
      }
      if (!preserveQuiz && nextRoute !== 'quiz') {
        setActiveQuiz(null);
      }
      setCurtainKey((k) => k + 1);
      setCurtainActive(true);
      window.location.hash = `#${nextRoute}`;
      setTimeout(() => {
        setRoute(nextRoute);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, 340);
      setTimeout(() => {
        setCurtainActive(false);
      }, 800);
    },
    [scrollToContact]
  );

  useEffect(() => {
    const onHash = () => {
      const next = getRouteFromHash();
      if (next === 'contact') {
        scrollToContact();
      } else {
        setRoute(next);
      }
    };
    if (getRouteFromHash() === 'contact') {
      setRoute('home');
      setTimeout(scrollToContact, 200);
    }
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [scrollToContact]);

  useEffect(() => {
    const nodes = document.querySelectorAll('#bb-main .a');
    nodes.forEach((el, idx) => {
      (el as HTMLElement).style.animationDelay = `${Math.min(idx, 12) * 65}ms`;
    });
  }, [route]);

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

  const handleSearchMcqs = (queryText: string, boardName?: string, gradeName?: string) => {
    setMcqSearch(queryText);
    setMcqBoard(boardName || '');
    setMcqGrade(gradeName || '');
    navigateWithCurtain('mcqs');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {curtainActive && <div key={curtainKey} className="cur go" />}
      <Navbar
        currentRoute={route}
        onNavigate={(r) => {
          if (r === 'mcqs') {
            setMcqSearch('');
            setMcqBoard('');
            setMcqGrade('');
          }
          navigateWithCurtain(r);
        }}
      />

      <main id="bb-main" key={route} className="flex-1">
        {route === 'home' && (
          <HomePage
            onNavigate={(r) => navigateWithCurtain(r)}
            onStartQuiz={handleStartQuiz}
            onSearchMcqs={handleSearchMcqs}
          />
        )}
        {route === 'classes' && (
          <ClassesPage
            onNavigate={(r) => navigateWithCurtain(r)}
            onStartQuiz={handleStartQuiz}
            onOpenMcqs={handleSearchMcqs}
          />
        )}
        {route === 'boards' && (
          <BoardsPage
            onNavigate={(r) => navigateWithCurtain(r)}
            onStartQuiz={handleStartQuiz}
            onOpenMcqs={handleSearchMcqs}
          />
        )}
        {route === 'subjects' && (
          <SubjectsPage
            onNavigate={(r) => navigateWithCurtain(r)}
            onStartQuiz={handleStartQuiz}
            onOpenMcqs={handleSearchMcqs}
          />
        )}
        {route === 'mcqs' && (
          <McqsPage
            initialSearch={mcqSearch}
            initialBoard={mcqBoard}
            initialGrade={mcqGrade}
            onStartQuiz={handleStartQuiz}
          />
        )}
        {route === 'papers' && <ClassPapersPage />}
        {route === 'study-resources' && (
          <StudyResourcesPage onNavigate={(r) => navigateWithCurtain(r)} />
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
        {route === 'about' && <AboutPage onNavigate={(r) => navigateWithCurtain(r)} />}
        {route === 'privacy' && <PrivacyPolicyPage onNavigate={(r) => navigateWithCurtain(r)} />}
        {route === 'terms' && <TermsOfServicePage onNavigate={(r) => navigateWithCurtain(r)} />}
        {route === 'delete-account' && <DeleteAccountPage onNavigate={(r) => navigateWithCurtain(r)} />}
      </main>

      <ContactSection />

      <Footer
        onNavigate={(r) => {
          if (r === 'mcqs') {
            setMcqSearch('');
            setMcqBoard('');
            setMcqGrade('');
          }
          navigateWithCurtain(r);
        }}
      />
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
