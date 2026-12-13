import React, { useEffect, useMemo, useState } from 'react';
import {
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
import type { PageRoute, UserRole } from '../types';

interface LoginPageProps {
  onNavigate: (route: PageRoute) => void;
}

type AuthTab = 'signin' | 'signup';

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const {
    user,
    profile,
    signingIn,
    authError,
    accountStatus,
    isAccountApproved,
    loginWithGoogle,
    loginWithEmail,
    signUpWithEmail,
    resendVerificationEmail,
    refreshVerificationStatus,
    sendUserPasswordReset,
    logout,
  } = useAuth();

  const [tab, setTab] = useState<AuthTab>('signin');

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
    if (user && user.emailVerified && profile && isAccountApproved) {
      onNavigate('dashboard');
    }
  }, [user, profile, isAccountApproved, onNavigate]);

  const selectPortalRole = (selectedRole: UserRole) => {
    setTab('signup');
    setRole(selectedRole);
    setLocalError('');
    setLocalNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setLocalNotice('');
    if (!loginEmail.trim() || !loginPassword) {
      setLocalError('Enter both email and password.');
      return;
    }
    setBusyAction(true);
    try {
      const res = await loginWithEmail(loginEmail, loginPassword);
      if (!res.verified) {
        setLocalNotice('Please verify your email address before continuing.');
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setLocalNotice('');

    if (!fullName.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!signupEmail.trim() || !signupEmail.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Password and Confirm Password do not match.');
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
        `Verification link sent to ${signupEmail.trim()}. Check your inbox, click the link, then click "I've Verified — Check Status".`
      );
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to register account.');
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
      setLocalError('Enter your registered email address to receive a password reset link.');
      return;
    }
    setBusyAction(true);
    try {
      await sendUserPasswordReset(target);
      setLocalNotice(`Password reset email sent to ${target}. Check your inbox and spam folder.`);
      setForgotMode(false);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Failed to send reset link.');
    } finally {
      setBusyAction(false);
    }
  };

  // Gate 1: Signed-in with Firebase Auth, waiting for Email Verification
  if (user && !user.emailVerified) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-[540px] mx-auto space-y-5">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl grid place-items-center shrink-0"
              style={{ background: 'rgba(15, 181, 168, 0.16)' }}
            >
              <MailCheck className="w-6 h-6 text-[var(--te)]" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold m-0">Verify Your Email</h1>
              <p className="text-xs text-[var(--mut)] m-0">
                Step 2 of 3 · Account activation requires email verification
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2 text-sm">
            <p className="m-0">
              A verification email was sent to{' '}
              <strong className="text-[var(--co)]">{user.email}</strong>.
            </p>
            <p className="m-0 text-xs text-[var(--mut)]">
              Open the verification link in your inbox (check spam/promotions if needed), then click
              the verification check button below.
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
                    'Email is not verified yet. Click the link in your email first, then try again.'
                  );
                }
              }}
              className="bb-btn flex-1 min-w-[200px]"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{signingIn ? 'Checking...' : "I've Verified — Check Status"}</span>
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
                  setLocalNotice(`Verification email resent to ${user.email}.`);
                } catch (err) {
                  setLocalError(err instanceof Error ? err.message : 'Unable to resend email.');
                } finally {
                  setBusyAction(false);
                }
              }}
              className="bb-btn gh sm"
            >
              Resend Email
            </button>
          </div>

          <div className="pt-3 border-t border-[var(--ln)] flex justify-between items-center text-xs text-[var(--mut)]">
            <span>Wrong email address?</span>
            <button
              type="button"
              onClick={logout}
              className="font-bold text-rose-500 bg-transparent border-0 cursor-pointer flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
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
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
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
                {isHeld ? 'Account Currently On Hold' : 'Pending Administrator Approval'}
              </h1>
              <p className="text-xs text-[var(--mut)] m-0">
                Signed in as {profile.email}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2 text-sm">
            {isHeld ? (
              <p className="m-0 text-[var(--mut)]">
                Your BrainBuzzPakistan account has been placed <strong>On Hold</strong> by an
                administrator. Please contact the platform administrator to reactivate your access.
              </p>
            ) : (
              <>
                <p className="m-0">
                  Requested Role:{' '}
                  <strong className="capitalize text-[var(--co)]">
                    {profile.requestedRole || profile.role}
                  </strong>
                </p>
                <p className="m-0 text-xs text-[var(--mut)] leading-relaxed">
                  Your email is verified. An administrator will approve your account and assign your
                  permitted boards, classes, and management sections in{' '}
                  <strong>Profile &amp; Language → Manage Users</strong>.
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
              <span>Check Approval Status</span>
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
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      {/* Main Auth Window */}
      <div className="bb-panel a max-w-[780px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--ln)]">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl grid place-items-center shrink-0"
              style={{ background: 'rgba(255, 106, 61, 0.16)' }}
            >
              <ShieldCheck className="w-6 h-6 text-[var(--co)]" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold m-0">
                BrainBuzzPakistan Portal
              </h1>
              <p className="text-xs sm:text-sm text-[var(--mut)] m-0">
                Unified Sign In &amp; Role-Based Sign Up for Students, Teachers, Parents &amp; Admin
              </p>
            </div>
          </div>

          {/* Sign In / Sign Up Switch */}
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
              Sign In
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
              Sign Up
            </button>
          </div>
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
        {tab === 'signin' && (
          <div className="space-y-5">
            {!forgotMode ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="bb-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Password</label>
                    <div className="relative">
                      <input
                        type={showLoginPwd ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter password"
                        className="bb-input text-sm pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPwd((v) => !v)}
                        aria-label={showLoginPwd ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-transparent border-0 text-[var(--mut)] cursor-pointer p-1"
                      >
                        {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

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
                    <span>Forgot / Reset Password?</span>
                  </button>

                  <button
                    type="submit"
                    disabled={busyAction || signingIn}
                    className="bb-btn sm"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{busyAction ? 'Signing In...' : 'Sign In with Email'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSendReset} className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-3">
                <div className="text-sm font-extrabold">Reset Your Password</div>
                <p className="text-xs text-[var(--mut)] m-0">
                  Enter your account email and we will send a secure Firebase password reset link.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="bb-input text-sm flex-1 min-w-[200px]"
                  />
                  <button type="submit" disabled={busyAction} className="bb-btn sm">
                    {busyAction ? 'Sending...' : 'Send Reset Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setForgotMode(false)}
                    className="bb-btn gh sm"
                  >
                    Back to Sign In
                  </button>
                </div>
              </form>
            )}

            <div className="flex items-center gap-3 text-xs text-[var(--mut)]">
              <div className="h-px flex-1 bg-[var(--ln)]" />
              <span>OR</span>
              <div className="h-px flex-1 bg-[var(--ln)]" />
            </div>

            <button
              type="button"
              onClick={() => void loginWithGoogle()}
              disabled={signingIn || busyAction}
              className="bb-btn gh w-full"
            >
              <LogIn className="w-4 h-4 text-[var(--co)]" />
              <span>{signingIn ? 'Connecting Google...' : 'Continue with Google'}</span>
            </button>
          </div>
        )}

        {/* TAB 2: SIGN UP (Role - Verify - Password) */}
        {tab === 'signup' && (
          <form onSubmit={handleSignUp} className="space-y-5">
            {/* Role - Verify - Password Stepper */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl border border-[var(--co)] bg-[var(--surface-alt)] flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[var(--co)] text-white text-xs font-extrabold grid place-items-center shrink-0">
                  1
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">Role</div>
                  <div className="text-[11px] text-[var(--mut)] capitalize truncate">{role}</div>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[var(--te)] bg-[var(--surface-alt)] flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[var(--te)] text-white text-xs font-extrabold grid place-items-center shrink-0">
                  2
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">Verify</div>
                  <div className="text-[11px] text-[var(--mut)] truncate">Email Verification</div>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[var(--sk)] bg-[var(--surface-alt)] flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[var(--sk)] text-white text-xs font-extrabold grid place-items-center shrink-0">
                  3
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">Password</div>
                  <div className="text-[11px] text-[var(--mut)] truncate">
                    {password.length >= 6 ? 'Ready' : '6+ chars'}
                  </div>
                </div>
              </div>
            </div>

            {/* Step 1: Role & Identity */}
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-3.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                1. Role &amp; Account Details
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="bb-input text-sm font-bold"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher (Requires Admin Approval)</option>
                    <option value="parent">Parent (Requires Admin Approval)</option>
                    <option value="admin">Admin (Requires Admin Approval)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ali Raza"
                    className="bb-input text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold mb-1">Exam Board</label>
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
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Class / Grade Level</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="bb-input text-sm"
                  >
                    {availableGrades.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Step 2: Verify */}
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
                  2. Verify Email Address
                </div>
                <span className="text-[11px] font-bold text-[var(--te)] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verification Link Sent on Submit
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Email Address (Verification Target)</label>
                <input
                  type="email"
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
                  After verifying your email, your <strong className="capitalize">{role}</strong>{' '}
                  request appears in Admin&apos;s <strong>Manage Users</strong> panel for approval
                  and section assignment.
                </p>
              )}
            </div>

            {/* Step 3: Password */}
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--sk)]">
                3. Set Password
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold mb-1">Password (min 6 characters)</label>
                  <div className="relative">
                    <input
                      type={showSignupPwd ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create strong password"
                      className="bb-input text-sm pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPwd((v) => !v)}
                      aria-label={showSignupPwd ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-transparent border-0 text-[var(--mut)] cursor-pointer p-1"
                    >
                      {showSignupPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Confirm Password</label>
                  <input
                    type={showSignupPwd ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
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
                    ? 'Creating Account...'
                    : `Create ${role.charAt(0).toUpperCase() + role.slice(1)} Account & Verify`}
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
                <span>Google Sign Up ({role.charAt(0).toUpperCase() + role.slice(1)})</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Role Portal Boxes Under Login / Sign Up Window: Teachers, Parents, Admin */}
      <div className="max-w-[980px] mx-auto space-y-3">
        <div className="text-center">
          <h2 className="text-lg font-extrabold m-0">Dedicated Role Portals</h2>
          <p className="text-xs text-[var(--mut)] m-0 mt-1">
            Select a role box below to pre-configure Sign Up for Teachers, Parents, or Admin.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Box 1: Teachers */}
          <div
            className="bb-card a flex flex-col justify-between gap-4"
            style={{ '--c': '#0fb5a8' } as React.CSSProperties}
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[var(--te)]/15 text-[var(--te)] grid place-items-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold m-0">Teachers</h3>
              <p className="text-xs text-[var(--mut)] leading-relaxed m-0">
                Create MCQs, upload past papers, publish study resources, and grade student
                quizzes within admin-assigned boards, grades, and studio sections.
              </p>
            </div>
            <button
              type="button"
              onClick={() => selectPortalRole('teacher')}
              className="bb-btn te sm w-full"
            >
              Sign Up as Teacher →
            </button>
          </div>

          {/* Box 2: Parents */}
          <div
            className="bb-card a flex flex-col justify-between gap-4"
            style={{ '--c': '#3b82f6' } as React.CSSProperties}
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[var(--sk)]/15 text-[var(--sk)] grid place-items-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold m-0">Parents</h3>
              <p className="text-xs text-[var(--mut)] leading-relaxed m-0">
                Monitor your child&apos;s board preparation, receive verified assessment alerts,
                review teacher feedback, and track performance milestones.
              </p>
            </div>
            <button
              type="button"
              onClick={() => selectPortalRole('parent')}
              className="bb-btn gh sm w-full"
            >
              Sign Up as Parent →
            </button>
          </div>

          {/* Box 3: Admin */}
          <div
            className="bb-card a flex flex-col justify-between gap-4"
            style={{ '--c': '#ff6a3d' } as React.CSSProperties}
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[var(--co)]/15 text-[var(--co)] grid place-items-center">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold m-0">Admin</h3>
              <p className="text-xs text-[var(--mut)] leading-relaxed m-0">
                Approve pending users, put accounts on hold, delete users, send password resets,
                and assign exact sections teachers can manage.
              </p>
            </div>
            <button
              type="button"
              onClick={() => selectPortalRole('admin')}
              className="bb-btn sm w-full"
            >
              Admin Access →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
