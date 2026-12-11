import React, { useState } from 'react';
import { AlertTriangle, FileText, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { PageRoute } from '../types';

interface LegalPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const PrivacyPolicyPage: React.FC<LegalPageProps> = ({ onNavigate }) => {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9">
      <div className="bb-panel a max-w-[820px] mx-auto space-y-5">
        <div className="flex items-center gap-2.5 text-[var(--te)]">
          <ShieldCheck className="w-6 h-6" />
          <span className="text-xs font-extrabold uppercase tracking-wider">Legal &amp; Privacy</span>
        </div>
        <h1 className="text-3xl font-extrabold m-0">Privacy Policy — BrainBuzzPakistan</h1>
        <p className="text-xs text-[var(--mut)]">Effective Date: 2026</p>

        <div className="space-y-4 text-sm text-[var(--mut)] leading-relaxed">
          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">1. Information We Collect</h2>
            <p className="m-0">
              When you sign in with Google, BrainBuzzPakistan stores your basic profile information (name, email
              address, selected exam board, and grade level), your quiz attempt scores/answers for automated analytics,
              and optional parent/guardian email details if you enable parent grade notifications.
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">2. How We Use Your Data</h2>
            <p className="m-0">
              Your data is used strictly to generate instant quiz feedback, track subject mastery in your dashboard,
              produce downloadable PDF performance reports, and send requested grade notifications to your configured
              parent or guardian email.
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">3. Data Control &amp; Account Deletion</h2>
            <p className="m-0">
              We do not sell personal data to third parties. You may update your profile and notification preferences
              at any time or permanently erase your account and quiz history using the{' '}
              <button
                type="button"
                onClick={() => onNavigate('delete-account')}
                className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Delete My Account
              </button>{' '}
              page.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export const TermsOfServicePage: React.FC<LegalPageProps> = () => {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9">
      <div className="bb-panel a max-w-[820px] mx-auto space-y-5">
        <div className="flex items-center gap-2.5 text-[var(--co)]">
          <FileText className="w-6 h-6" />
          <span className="text-xs font-extrabold uppercase tracking-wider">Platform Terms</span>
        </div>
        <h1 className="text-3xl font-extrabold m-0">Terms of Service — BrainBuzzPakistan</h1>
        <p className="text-xs text-[var(--mut)]">Effective Date: 2026</p>

        <div className="space-y-4 text-sm text-[var(--mut)] leading-relaxed">
          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">1. Independent Educational Purpose</h2>
            <p className="m-0">
              BrainBuzzPakistan is an independent, privately run study and MCQ practice platform. It is not affiliated
              with or endorsed by the Government of Pakistan, FPSC, PPSC, FIA, NTS, or any educational board. All
              quizzes, mock tests, and past paper resources are provided solely for educational preparation.
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">2. Verification of Official Notices</h2>
            <p className="m-0">
              We do not accept job applications, conduct official tests, or issue official recruitment results. Users
              must always confirm official job advertisements, syllabi, test schedules, and results directly on official
              government portals including fpsc.gov.pk, ppsc.gop.pk, fia.gov.pk, and the National Jobs Portal.
            </p>
          </div>

          <div>
            <h2 className="text-base font-extrabold text-[var(--ink)] mb-1">3. Acceptable Use</h2>
            <p className="m-0">
              Teachers and administrators must only publish accurate academic questions and study guides within their
              assigned standards. Automated scraping or misuse of user accounts is prohibited.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export const DeleteAccountPage: React.FC<LegalPageProps> = ({ onNavigate }) => {
  const { user, profile, deleteMyAccount } = useAuth();
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [deleted, setDeleted] = useState(false);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmText.trim().toUpperCase() !== 'DELETE') {
      setErrorMsg('Please type DELETE in the confirmation box to proceed.');
      return;
    }
    setErrorMsg('');
    setDeleting(true);
    try {
      await deleteMyAccount();
      setDeleted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to delete account automatically. Please sign in again and retry.'
      );
    } finally {
      setDeleting(false);
    }
  };

  if (deleted) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-[540px] mx-auto text-center space-y-4">
          <div className="text-4xl">✓</div>
          <h1 className="text-2xl font-extrabold">Account Deleted</h1>
          <p className="text-sm text-[var(--mut)]">
            Your BrainBuzzPakistan profile, quiz attempt records, and authentication account have been permanently
            removed.
          </p>
          <button type="button" onClick={() => onNavigate('home')} className="bb-btn sm">
            Return to Home
          </button>
        </div>
      </section>
    );
  }

  if (!user || !profile) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-[540px] mx-auto text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
          <h1 className="text-2xl font-extrabold">Delete My Account</h1>
          <p className="text-sm text-[var(--mut)]">
            Please sign in to the BrainBuzzPakistan account you want to permanently delete.
          </p>
          <button type="button" onClick={() => onNavigate('login')} className="bb-btn sm">
            Sign In to Continue →
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-10">
      <div className="bb-panel a max-w-[600px] mx-auto space-y-5">
        <div className="flex items-center gap-2.5 text-rose-500">
          <AlertTriangle className="w-6 h-6" />
          <span className="text-xs font-extrabold uppercase tracking-wider">Permanent Action</span>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold m-0">Delete My Account</h1>
          <p className="text-sm text-[var(--mut)] mt-1.5">
            Signed in as <strong className="text-[var(--ink)]">{profile.email}</strong>
          </p>
        </div>

        <div className="p-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 text-xs sm:text-sm text-[var(--mut)] space-y-1.5">
          <p className="font-bold text-rose-500 m-0">This action cannot be undone and will permanently delete:</p>
          <ul className="list-disc pl-5 m-0 space-y-1">
            <li>Your BrainBuzzPakistan profile &amp; parent notification settings</li>
            <li>All saved quiz attempts &amp; dashboard performance history</li>
            <li>Your BrainBuzzPakistan sign-in account access</li>
          </ul>
        </div>

        <form onSubmit={handleDelete} className="space-y-4">
          <div>
            <label htmlFor="delete-confirm" className="block text-xs font-bold mb-1.5">
              Type <strong className="text-rose-500">DELETE</strong> to confirm permanent removal
            </label>
            <input
              id="delete-confirm"
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="bb-input text-sm"
            />
          </div>

          {errorMsg && <p className="text-xs font-bold text-rose-500">{errorMsg}</p>}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={deleting || confirmText.trim().toUpperCase() !== 'DELETE'}
              className="bb-btn sm"
              style={{ background: '#e11d48', boxShadow: '0 10px 24px -10px #e11d48' }}
            >
              <Trash2 className="w-4 h-4" />
              <span>{deleting ? 'Deleting Account...' : 'Permanently Delete My Account'}</span>
            </button>
            <button type="button" onClick={() => onNavigate('profile')} className="bb-btn gh sm">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
