import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  LogIn,
  LogOut,
  MailCheck,
  PauseCircle,
  RefreshCw,
  Shield,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { BOARDS, getGradesForBoard } from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { trBoard, trGrade, trRole } from '../lib/i18n';
import type { PageRoute, UserRole } from '../types';

interface LoginPageProps {
  mode?: 'user' | 'admin';
  onNavigate: (route: PageRoute) => void;
}

type AuthTab = 'signin' | 'signup';

export const LoginPage: React.FC<LoginPageProps> = ({ mode = 'user', onNavigate }) => {
  const {
    user,
    profile,
    signingIn,
    authError,
    accountStatus,
    isAccountApproved,
    isAdmin,
    loginWithGoogle,
    loginWithEmail,
    signUpWithEmail,
    resendVerificationEmail,
    refreshVerificationStatus,
    sendUserPasswordReset,
    logout,
  } = useAuth();
  const { isUrdu, t } = useLanguage();
  const isAdminMode = mode === 'admin';

  const [tab, setTab] = useState<AuthTab>('signin');
  const [selectedSignInRole, setSelectedSignInRole] = useState<'student' | 'teacher' | 'parent'>('student');
  const loginEmailInputRef = useRef<HTMLInputElement | null>(null);

  // Sign-In state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  // Sign-Up state (Role - Verify - Password)
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [board, setBoard] = useState('Federal Board');
  const [grade, setGrade] = useState('Grade 10');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPwd, setShowSignupPwd] = useState(false);

  const [localError, setLocalError] = useState('');
  const [localNotice, setLocalNotice] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  const availableGrades = useMemo(() => getGradesForBoard(board), [board]);

  useEffect(() => {
    if (isAdminMode) {
      setTab('signin');
    }
  }, [isAdminMode]);

  useEffect(() => {
    if (user && user.emailVerified && profile && isAccountApproved) {
      if (isAdminMode) {
        if (isAdmin || profile.role === 'admin') {
          onNavigate('manage');
        }
      } else {
        onNavigate('dashboard');
      }
    }
  }, [user, profile, isAccountApproved, isAdminMode, isAdmin, onNavigate]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setLocalNotice('');
    if (!loginEmail.trim() || !loginPassword) {
      setLocalError(t('Enter both email and password.', 'ای میل اور پاس ورڈ دونوں درج کریں۔'));
      return;
    }
    setBusyAction(true);
    try {
      const res = await loginWithEmail(loginEmail, loginPassword);
      if (!res.verified) {
        setLocalNotice(
          t(
            'Please verify your email address before continuing.',
            'آگے بڑھنے سے پہلے براہ کرم اپنا ای میل پتہ تصدیق کریں۔'
          )
        );
      }
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : t('Unable to sign in.', 'سائن ان نہیں ہو سکا۔')
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setLocalNotice('');

    if (!fullName.trim()) {
      setLocalError(t('Please enter your full name.', 'براہ کرم اپنا پورا نام درج کریں۔'));
      return;
    }
    if (!signupEmail.trim() || !signupEmail.includes('@')) {
      setLocalError(t('Please enter a valid email address.', 'براہ کرم درست ای میل پتہ درج کریں۔'));
      return;
    }
    if (password.length < 6) {
      setLocalError(
        t(
          'Password must be at least 6 characters long.',
          'پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔'
        )
      );
      return;
    }
    if (password !== confirmPassword) {
      setLocalError(
        t(
          'Password and Confirm Password do not match.',
          'پاس ورڈ اور تصدیقی پاس ورڈ آپس میں مطابقت نہیں رکھتے۔'
        )
      );
      return;
    }

    setBusyAction(true);
    try {
      await signUpWithEmail({
        displayName: fullName,
        email: signupEmail,
        password,
        role,
        board,
        grade,
      });
      setLocalNotice(
        t(
          `Verification link sent to ${signupEmail.trim()}. Check your inbox, click the link, then click "I've Verified — Check Status".`,
          `تصدیقی لنک ${signupEmail.trim()} پر بھیج دیا گیا ہے۔ اپنا ان باکس چیک کریں، لنک پر کلک کریں اور پھر "میں نے تصدیق کر دی ہے" بٹن دبائیں۔`
        )
      );
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : t('Unable to register account.', 'اکاؤنٹ رجسٹر نہیں ہو سکا۔')
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleSendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setLocalNotice('');
    const target = resetEmail.trim() || loginEmail.trim();
    if (!target) {
      setLocalError(
        t(
          'Enter your registered email address to receive a password reset link.',
          'پاس ورڈ ری سیٹ لنک حاصل کرنے کے لیے اپنا رجسٹرڈ ای میل پتہ درج کریں۔'
        )
      );
      return;
    }
    setBusyAction(true);
    try {
      await sendUserPasswordReset(target);
      setLocalNotice(
        t(
          `Password reset email sent to ${target}. Check your inbox and spam folder.`,
          `پاس ورڈ ری سیٹ ای میل ${target} پر بھیج دی گئی ہے۔ ان باکس اور اسپیم فولڈر چیک کریں۔`
        )
      );
      setForgotMode(false);
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : t('Failed to send reset link.', 'ری سیٹ لنک بھیجنے میں ناکامی ہوئی۔')
      );
    } finally {
      setBusyAction(false);
    }
  };

  // Gate 1: Signed-in with Firebase Auth, waiting for Email Verification
  if (user && !user.emailVerified) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12 text-start">
        <div className="bb-panel a max-w-[540px] mx-auto space-y-5">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl grid place-items-center shrink-0"
              style={{ background: 'rgba(15, 181, 168, 0.16)' }}
            >
              <MailCheck className="w-6 h-6 text-[var(--te)]" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold m-0">
                {t('Verify Your Email', 'اپنے ای میل کی تصدیق کریں')}
              </h1>
              <p className="text-xs text-[var(--mut)] m-0">
                {t(
                  'Step 2 of 3 · Account activation requires email verification',
                  'مرحلہ 2 از 3 · اکاؤنٹ فعال کرنے کے لیے ای میل تصدیق ضروری ہے'
                )}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2 text-sm">
            <p className="m-0">
              {t('A verification email was sent to', 'تصدیقی ای میل اس پتے پر بھیجی گئی ہے:')}{' '}
              <strong dir="ltr" className="text-[var(--co)]">
                {user.email}
              </strong>
              .
            </p>
            <p className="m-0 text-xs text-[var(--mut)]">
              {t(
                'Open the verification link in your inbox (check spam/promotions if needed), then click the verification check button below.',
                'اپنے ان باکس (یا اسپیم/پروموشنز) میں موجود لنک کھولیں اور نیچے تصدیق چیک کرنے کے بٹن پر کلک کریں۔'
              )}
            </p>
          </div>

          {localNotice && <p className="text-xs font-bold text-[var(--te)] m-0">{localNotice}</p>}
          {(localError || authError) && (
            <p className="text-xs font-bold text-rose-500 m-0">{localError || authError}</p>
          )}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={signingIn || busyAction}
              onClick={async () => {
                setLocalError('');
                setLocalNotice('');
                const ok = await refreshVerificationStatus();
                if (!ok) {
                  setLocalError(
                    t(
                      'Email is not verified yet. Click the link in your email first, then try again.',
                      'ای میل ابھی تصدیق نہیں ہوئی۔ پہلے ای میل میں موجود لنک پر کلک کریں اور دوبارہ کوشش کریں۔'
                    )
                  );
                }
              }}
              className="bb-btn flex-1 min-w-[200px]"
            >
              <RefreshCw className="w-4 h-4" />
              <span>
                {signingIn
                  ? t('Checking...', 'چیک ہو رہا ہے...')
                  : t("I've Verified — Check Status", 'میں نے تصدیق کر دی ہے — چیک کریں')}
              </span>
            </button>

            <button
              type="button"
              disabled={busyAction}
              onClick={async () => {
                setLocalError('');
                setLocalNotice('');
                setBusyAction(true);
                try {
                  await resendVerificationEmail();
                  setLocalNotice(
                    t(
                      `Verification email resent to ${user.email}.`,
                      `تصدیقی ای میل دوبارہ ${user.email} پر بھیج دی گئی ہے۔`
                    )
                  );
                } catch (err) {
                  setLocalError(
                    err instanceof Error
                      ? err.message
                      : t('Unable to resend email.', 'ای میل دوبارہ نہیں بھیجی جا سکی۔')
                  );
                } finally {
                  setBusyAction(false);
                }
              }}
              className="bb-btn gh sm"
            >
              {t('Resend Email', 'ای میل دوبارہ بھیجیں')}
            </button>
          </div>

          <div className="pt-3 border-t border-[var(--ln)] flex justify-between items-center text-xs text-[var(--mut)]">
            <span>{t('Wrong email address?', 'غلط ای میل پتہ؟')}</span>
            <button
              type="button"
              onClick={logout}
              className="font-bold text-rose-500 bg-transparent border-0 cursor-pointer flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('Sign Out', 'لاگ آؤٹ')}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Gate 2: Email verified, but Pending Admin Approval or Account On Hold
  if (user && user.emailVerified && profile && !isAccountApproved) {
    const isHeld = accountStatus === 'hold';
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12 text-start">
        <div className="bb-panel a max-w-[540px] mx-auto space-y-5">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl grid place-items-center shrink-0"
              style={{
                background: isHeld ? 'rgba(244, 63, 94, 0.16)' : 'rgba(245, 158, 11, 0.18)',
              }}
            >
              {isHeld ? (
                <PauseCircle className="w-6 h-6 text-rose-500" />
              ) : (
                <Clock className="w-6 h-6 text-amber-500" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold m-0">
                {isHeld
                  ? t('Account Currently On Hold', 'اکاؤنٹ فی الحال ہولڈ پر ہے')
                  : t('Pending Administrator Approval', 'ایڈمن کی منظوری درکار ہے')}
              </h1>
              <p className="text-xs text-[var(--mut)] m-0">
                {t('Signed in as', 'سائن ان ای میل:')}{' '}
                <span dir="ltr">{profile.email}</span>
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2 text-sm">
            {isHeld ? (
              <p className="m-0 text-[var(--mut)]">
                {t(
                  'Your BrainBuzzPakistan account has been placed On Hold by an administrator. Please contact the platform administrator to reactivate your access.',
                  'آپ کا BrainBuzzPakistan اکاؤنٹ ایڈمنسٹریٹر کی جانب سے عارضی طور پر ہولڈ پر رکھا گیا ہے۔ بحالی کے لیے ایڈمنسٹریٹر سے رابطہ کریں۔'
                )}
              </p>
            ) : (
              <>
                <p className="m-0">
                  {t('Requested Role:', 'درخواست کردہ کردار:')}{' '}
                  <strong className="text-[var(--co)]">
                    {trRole(profile.requestedRole || profile.role, isUrdu)}
                  </strong>
                </p>
                <p className="m-0 text-xs text-[var(--mut)] leading-relaxed">
                  {t(
                    'Your email is verified. An administrator will approve your account and assign your permitted boards, classes, and management sections in Profile & Language → Manage Users.',
                    'آپ کی ای میل تصدیق ہو چکی ہے۔ ایڈمنسٹریٹر پروفائل اور زبان → صارفین کا انتظام میں آپ کا اکاؤنٹ منظور کر کے بورڈز، جماعتیں اور سیکشنز مقرر کرے گا۔'
                  )}
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bb-btn te sm"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{t('Check Approval Status', 'منظوری کا اسٹیٹس چیک کریں')}</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                onNavigate('home');
              }}
              className="bb-btn gh sm"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('Sign Out', 'لاگ آؤٹ')}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Gate 3 (Admin portal only): signed in as non-admin user
  if (isAdminMode && user && user.emailVerified && profile && isAccountApproved && !isAdmin && profile.role !== 'admin') {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12 text-start">
        <div className="bb-panel a max-w-[540px] mx-auto space-y-5">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl grid place-items-center shrink-0"
              style={{ background: 'rgba(255, 106, 61, 0.16)' }}
            >
              <Shield className="w-6 h-6 text-[var(--co)]" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold m-0">
                {t('Administrator Access Required', 'ایڈمنسٹریٹر رسائی درکار ہے')}
              </h1>
              <p className="text-xs text-[var(--mut)] m-0">
                {t('Signed in as', 'سائن ان ای میل:')}{' '}
                <span dir="ltr">{profile.email}</span> ({trRole(profile.role, isUrdu)})
              </p>
            </div>
          </div>

          <p className="text-sm text-[var(--mut)] m-0 leading-relaxed">
            {t(
              'This page is restricted to platform Administrators. Sign out to log in with an Administrator account, or continue to your dashboard.',
              'یہ صفحہ صرف ایڈمنسٹریٹرز کے لیے مختص ہے۔ ایڈمن اکاؤنٹ سے سائن ان کرنے کے لیے لاگ آؤٹ کریں یا اپنے ڈیش بورڈ پر جائیں۔'
            )}
          </p>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="bb-btn te sm"
            >
              <span>{t('Go to Dashboard', 'ڈیش بورڈ پر جائیں')}</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="bb-btn gh sm"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('Sign Out & Switch Account', 'سائن آؤٹ کریں')}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-10 space-y-8 text-start">
      {/* Main Auth Window */}
      <div className={`bb-panel a mx-auto space-y-6 ${isAdminMode ? 'max-w-[560px]' : 'max-w-[780px]'}`}>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--ln)]">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl grid place-items-center shrink-0"
              style={{ background: 'rgba(255, 106, 61, 0.16)' }}
            >
              {isAdminMode ? (
                <Shield className="w-6 h-6 text-[var(--co)]" />
              ) : (
                <ShieldCheck className="w-6 h-6 text-[var(--co)]" />
              )}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold m-0">
                {isAdminMode
                  ? t('Admin Sign In', 'ایڈمن سائن ان')
                  : t('BrainBuzzPakistan Portal', 'BrainBuzzPakistan پورٹل')}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                {isAdminMode
                  ? t(
                      'Dedicated Administrator Sign In for BrainBuzz Pakistan management.',
                      'BrainBuzz Pakistan کے انتظام کے لیے مخصوص ایڈمنسٹریٹر سائن ان پورٹل۔'
                    )
                  : t(
                      'Sign In & Role-Based Sign Up for Students, Teachers & Parents',
                      'طلباء، اساتذہ اور والدین کے لیے سائن ان اور رجسٹریشن پورٹل'
                    )}
              </p>
            </div>
          </div>

          {/* Sign In / Sign Up Switch (hidden in dedicated /admin/ login) */}
          {isAdminMode ? (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="bb-btn gh sm shrink-0"
            >
              <ArrowLeft className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
              <span>{t('User Login', 'صارف لاگ ان')}</span>
            </button>
          ) : (
            <div
              className="inline-flex p-1 rounded-full shrink-0"
              style={{ background: 'var(--track)' }}
            >
              <button
                type="button"
                onClick={() => {
                  setTab('signin');
                  setForgotMode(false);
                  setLocalError('');
                  setLocalNotice('');
                }}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold border-0 cursor-pointer transition-all ${
                  tab === 'signin'
                    ? 'bg-[var(--surface)] text-[var(--co)] shadow-sm'
                    : 'bg-transparent text-[var(--mut)]'
                }`}
              >
                {t('Sign In', 'سائن ان')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('signup');
                  setLocalError('');
                  setLocalNotice('');
                }}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold border-0 cursor-pointer transition-all ${
                  tab === 'signup'
                    ? 'bg-[var(--surface)] text-[var(--co)] shadow-sm'
                    : 'bg-transparent text-[var(--mut)]'
                }`}
              >
                {t('Sign Up', 'رجسٹریشن (سائن اپ)')}
              </button>
            </div>
          )}
        </div>

        {(localError || authError) && (
          <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs sm:text-sm font-bold text-rose-500">
            {localError || authError}
          </div>
        )}
        {localNotice && (
          <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs sm:text-sm font-bold text-emerald-500">
            {localNotice}
          </div>
        )}

        {/* TAB 1: SIGN IN */}
        {(isAdminMode || tab === 'signin') && (
          <div className="space-y-5">
            {!forgotMode ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      {t('Email Address', 'ای میل پتہ')}
                    </label>
                    <input
                      ref={loginEmailInputRef}
                      type="email"
                      dir="ltr"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder={isAdminMode ? 'admin@brainbuzzpakistan.site.je' : 'name@example.com'}
                      className="bb-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      {t('Password', 'پاس ورڈ')}
                    </label>
                    <div className="relative">
                      <input
                        type={showLoginPwd ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder={t('Enter password', 'پاس ورڈ درج کریں')}
                        className="bb-input text-sm pe-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPwd((v) => !v)}
                        aria-label={
                          showLoginPwd
                            ? t('Hide password', 'پاس ورڈ چھپائیں')
                            : t('Show password', 'پاس ورڈ دکھائیں')
                        }
                        className="absolute end-2.5 top-1/2 -translate-y-1/2 bg-transparent border-0 text-[var(--mut)] cursor-pointer p-1"
                      >
                        {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Compact Role Cards under Email Address (Student, Teacher, Parents) */}
                {!isAdminMode && (
                  <div className="grid grid-cols-3 gap-2.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSignInRole('student');
                        loginEmailInputRef.current?.focus();
                      }}
                      className={`px-3 py-2.5 rounded-xl border text-center cursor-pointer transition-all flex items-center justify-center gap-2 font-extrabold text-xs sm:text-sm ${
                        selectedSignInRole === 'student'
                          ? 'border-[var(--co)] bg-[var(--co)]/15 text-[var(--co)] shadow-sm'
                          : 'border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--co)]/60'
                      }`}
                    >
                      <BookOpen className="w-4 h-4 shrink-0" />
                      <span>{t('Student', 'طالب علم')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSignInRole('teacher');
                        loginEmailInputRef.current?.focus();
                      }}
                      className={`px-3 py-2.5 rounded-xl border text-center cursor-pointer transition-all flex items-center justify-center gap-2 font-extrabold text-xs sm:text-sm ${
                        selectedSignInRole === 'teacher'
                          ? 'border-[var(--te)] bg-[var(--te)]/15 text-[var(--te)] shadow-sm'
                          : 'border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--te)]/60'
                      }`}
                    >
                      <GraduationCap className="w-4 h-4 shrink-0" />
                      <span>{t('Teacher', 'استاد / ٹیچر')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSignInRole('parent');
                        loginEmailInputRef.current?.focus();
                      }}
                      className={`px-3 py-2.5 rounded-xl border text-center cursor-pointer transition-all flex items-center justify-center gap-2 font-extrabold text-xs sm:text-sm ${
                        selectedSignInRole === 'parent'
                          ? 'border-[var(--sk)] bg-[var(--sk)]/15 text-[var(--sk)] shadow-sm'
                          : 'border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--sk)]/60'
                      }`}
                    >
                      <Users className="w-4 h-4 shrink-0" />
                      <span>{t('Parents', 'والدین')}</span>
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(loginEmail);
                      setForgotMode(true);
                      setLocalError('');
                      setLocalNotice('');
                    }}
                    className="text-xs font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer p-0 flex items-center gap-1"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>{t('Forgot / Reset Password?', 'پاس ورڈ بھول گئے / ری سیٹ کریں؟')}</span>
                  </button>

                  <button
                    type="submit"
                    disabled={busyAction || signingIn}
                    className="bb-btn sm"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>
                      {busyAction
                        ? t('Signing In...', 'سائن ان ہو رہا ہے...')
                        : isAdminMode
                        ? t('Sign In to Admin Portal', 'ایڈمن پورٹل میں سائن ان')
                        : t('Sign In with Email', 'ای میل کے ذریعے سائن ان')}
                    </span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSendReset} className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-3">
                <div className="text-sm font-extrabold">
                  {t('Reset Your Password', 'اپنا پاس ورڈ ری سیٹ کریں')}
                </div>
                <p className="text-xs text-[var(--mut)] m-0">
                  {t(
                    'Enter your account email and we will send a secure Firebase password reset link.',
                    'اپنا اکاؤنٹ ای میل درج کریں، ہم آپ کو محفوظ پاس ورڈ ری سیٹ لنک بھیج دیں گے۔'
                  )}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <input
                    type="email"
                    dir="ltr"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="bb-input text-sm flex-1 min-w-[200px]"
                  />
                  <button type="submit" disabled={busyAction} className="bb-btn sm">
                    {busyAction
                      ? t('Sending...', 'بھیجا جا رہا ہے...')
                      : t('Send Reset Link', 'ری سیٹ لنک بھیجیں')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setForgotMode(false)}
                    className="bb-btn gh sm"
                  >
                    {t('Back to Sign In', 'واپس سائن ان پر')}
                  </button>
                </div>
              </form>
            )}

            <div className="flex items-center gap-3 text-xs text-[var(--mut)]">
              <div className="h-px flex-1 bg-[var(--ln)]" />
              <span>{t('OR', 'یا')}</span>
              <div className="h-px flex-1 bg-[var(--ln)]" />
            </div>

            <button
              type="button"
              onClick={() => void loginWithGoogle()}
              disabled={signingIn || busyAction}
              className="bb-btn gh w-full"
            >
              <LogIn className="w-4 h-4 text-[var(--co)]" />
              <span>
                {signingIn
                  ? t('Connecting Google...', 'گوگل سے رابطہ ہو رہا ہے...')
                  : isAdminMode
                  ? t('Continue with Google (Admin)', 'گوگل کے ذریعے جاری رکھیں (ایڈمن)')
                  : t('Continue with Google', 'گوگل کے ذریعے جاری رکھیں')}
              </span>
            </button>
          </div>
        )}

        {/* TAB 2: SIGN UP (Role - Verify - Password) */}
        {!isAdminMode && tab === 'signup' && (
          <form onSubmit={handleSignUp} className="space-y-5">
            {/* Role - Verify - Password Stepper */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl border border-[var(--co)] bg-[var(--surface-alt)] flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[var(--co)] text-white text-xs font-extrabold grid place-items-center shrink-0">
                  1
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">{t('Role', 'کردار')}</div>
                  <div className="text-[11px] text-[var(--mut)] truncate">
                    {trRole(role, isUrdu)}
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[var(--te)] bg-[var(--surface-alt)] flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[var(--te)] text-white text-xs font-extrabold grid place-items-center shrink-0">
                  2
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">{t('Verify', 'تصدیق')}</div>
                  <div className="text-[11px] text-[var(--mut)] truncate">
                    {t('Email Verification', 'ای میل کی تصدیق')}
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[var(--sk)] bg-[var(--surface-alt)] flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[var(--sk)] text-white text-xs font-extrabold grid place-items-center shrink-0">
                  3
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">{t('Password', 'پاس ورڈ')}</div>
                  <div className="text-[11px] text-[var(--mut)] truncate">
                    {password.length >= 6 ? t('Ready', 'تیار') : t('6+ chars', 'کم از کم 6 حروف')}
                  </div>
                </div>
              </div>
            </div>

            {/* Step 1: Role & Identity */}
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-3.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                {t('1. Role & Account Details', '1۔ کردار اور اکاؤنٹ کی تفصیلات')}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold mb-1">{t('Role', 'کردار')}</label>
                  <select
                    value={role === 'admin' ? 'student' : role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="bb-input text-sm font-bold"
                  >
                    <option value="student">{t('Student', 'طالب علم')}</option>
                    <option value="teacher">
                      {t('Teacher (Requires Admin Approval)', 'استاد / ٹیچر (ایڈمن منظوری درکار)')}
                    </option>
                    <option value="parent">
                      {t('Parent (Requires Admin Approval)', 'والدین (ایڈمن منظوری درکار)')}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">{t('Full Name', 'پورا نام')}</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t('e.g. Ali Raza', 'مثلاً علی رضا')}
                    className="bb-input text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    {t('Exam Board', 'تعلیمی بورڈ')}
                  </label>
                  <select
                    value={board}
                    onChange={(e) => {
                      const nextBoard = e.target.value;
                      setBoard(nextBoard);
                      const nextGrades = getGradesForBoard(nextBoard);
                      if (!nextGrades.includes(grade)) {
                        setGrade(nextGrades[0] || 'General');
                      }
                    }}
                    className="bb-input text-sm"
                  >
                    {BOARDS.map((b) => (
                      <option key={b.name} value={b.name}>
                        {trBoard(b.name, isUrdu)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    {t('Class / Grade Level', 'جماعت / کلاس')}
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="bb-input text-sm"
                  >
                    {availableGrades.map((g) => (
                      <option key={g} value={g}>
                        {trGrade(g, isUrdu)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Step 2: Verify */}
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
                  {t('2. Verify Email Address', '2۔ ای میل پتہ تصدیق کریں')}
                </div>
                <span className="text-[11px] font-bold text-[var(--te)] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t('Verification Link Sent on Submit', 'جمع کرانے پر تصدیقی لنک بھیجا جائے گا')}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">
                  {t('Email Address (Verification Target)', 'ای میل پتہ (تصدیق کے لیے)')}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  maxLength={256}
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="bb-input text-sm"
                />
              </div>

              {(role === 'teacher' || role === 'parent' || role === 'admin') && (
                <p className="text-[11px] text-[var(--mut)] m-0">
                  {t(
                    `After verifying your email, your ${role} request appears in Admin's Manage Users panel for approval and section assignment.`,
                    `ای میل تصدیق کے بعد آپ کی ${trRole(role, true)} درخواست منظوری اور سیکشن تفویض کے لیے ایڈمن کے "صارفین کا انتظام" پینل میں نظر آئے گی۔`
                  )}
                </p>
              )}
            </div>

            {/* Step 3: Password */}
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--sk)]">
                {t('3. Set Password', '3۔ پاس ورڈ مقرر کریں')}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    {t('Password (min 6 characters)', 'پاس ورڈ (کم از کم 6 حروف)')}
                  </label>
                  <div className="relative">
                    <input
                      type={showSignupPwd ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('Create strong password', 'مضبوط پاس ورڈ بنائیں')}
                      className="bb-input text-sm pe-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPwd((v) => !v)}
                      aria-label={
                        showSignupPwd
                          ? t('Hide password', 'پاس ورڈ چھپائیں')
                          : t('Show password', 'پاس ورڈ دکھائیں')
                      }
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 bg-transparent border-0 text-[var(--mut)] cursor-pointer p-1"
                    >
                      {showSignupPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    {t('Confirm Password', 'پاس ورڈ کی تصدیق')}
                  </label>
                  <input
                    type={showSignupPwd ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t('Re-enter password', 'پاس ورڈ دوبارہ درج کریں')}
                    className="bb-input text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={busyAction || signingIn}
                className="bb-btn flex-1 min-w-[220px]"
              >
                <UserPlus className="w-4 h-4" />
                <span>
                  {busyAction
                    ? t('Creating Account...', 'اکاؤنٹ بنایا جا رہا ہے...')
                    : t(
                        `Create ${role.charAt(0).toUpperCase() + role.slice(1)} Account & Verify`,
                        `${trRole(role, true)} اکاؤنٹ بنائیں اور تصدیق کریں`
                      )}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  void loginWithGoogle({
                    displayName: fullName.trim() || 'BrainBuzzPakistan User',
                    requestedRole: role,
                    board,
                    grade,
                  })
                }
                disabled={signingIn || busyAction}
                className="bb-btn gh"
              >
                <LogIn className="w-4 h-4 text-[var(--co)]" />
                <span>
                  {t(
                    `Google Sign Up (${role.charAt(0).toUpperCase() + role.slice(1)})`,
                    `گوگل سائن اپ (${trRole(role, true)})`
                  )}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
