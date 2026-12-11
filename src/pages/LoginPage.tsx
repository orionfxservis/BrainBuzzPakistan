import React, { useEffect } from 'react';
import { LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { PageRoute } from '../types';

interface LoginPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { user, profile, signingIn, authError, loginWithGoogle } = useAuth();

  useEffect(() => {
    if (user && profile) {
      onNavigate('dashboard');
    }
  }, [user, profile, onNavigate]);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
      <div className="bb-panel a max-w-[480px] mx-auto text-center space-y-5">
        <div
          className="w-14 h-14 rounded-2xl mx-auto grid place-items-center text-2xl"
          style={{ background: 'rgba(255, 106, 61, 0.16)' }}
        >
          🔐
        </div>
        <div>
          <h1 className="text-3xl font-extrabold">Sign In to BrainBuzzPakistan</h1>
          <p className="text-sm text-[var(--mut)] mt-2 leading-relaxed">
            Access your personalized student dashboard, instant analytics, PDF reports, parent grade alerts, and
            Teacher/Admin studio.
          </p>
        </div>

        <div className="text-start p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2 text-xs text-[var(--mut)]">
          <div className="flex items-center gap-2 font-bold text-[var(--ink)]">
            <ShieldCheck className="w-4 h-4 text-[var(--te)]" />
            <span>Role-Based Access Control</span>
          </div>
          <div>· Students: Take quizzes, view class papers, export PDFs &amp; track analytics</div>
          <div>· Teachers: Create MCQs, upload class papers &amp; mark student answers</div>
          <div>· Administrators: Full content control &amp; user role assignments</div>
        </div>

        {authError && <p className="text-sm font-bold text-rose-500">{authError}</p>}

        <button type="button" onClick={loginWithGoogle} disabled={signingIn} className="bb-btn w-full">
          <LogIn className="w-4 h-4" />
          <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
        </button>
      </div>
    </section>
  );
};
