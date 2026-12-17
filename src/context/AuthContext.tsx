import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
} from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import type { AccountStatus, PaymentMethod, TeacherSection, UserProfile, UserRole } from '../types';

interface PendingSignupPayload {
  displayName: string;
  requestedRole: UserRole;
  board: string;
  grade: string;
}

interface SignUpWithEmailInput {
  displayName: string;
  email: string;
  password: string;
  role: UserRole;
  board: string;
  grade: string;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  signingIn: boolean;
  authError: string;
  accountStatus: AccountStatus;
  isAccountApproved: boolean;
  isAdmin: boolean;
  isTeacherOrAdmin: boolean;
  loginWithGoogle: (pendingRoleInfo?: PendingSignupPayload) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<{ verified: boolean }>;
  signUpWithEmail: (input: SignUpWithEmailInput) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  sendUserPasswordReset: (email: string) => Promise<void>;
  changeMyPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  updateMyProfile: (updates: {
    displayName: string;
    board: string;
    grade: string;
    preferredLanguage?: 'English' | 'Urdu';
    parentEmail: string;
    parentName: string;
    notifyParent: boolean;
    schoolName?: string;
    studentWhatsapp?: string;
    guardianWhatsapp?: string;
    sessionYear?: string;
    paymentMethod?: PaymentMethod | '';
    paymentReference?: string;
    studentFormCompleted?: boolean;
  }) => Promise<void>;
  deleteMyAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  authReady: false,
  signingIn: false,
  authError: '',
  accountStatus: 'approved',
  isAccountApproved: false,
  isAdmin: false,
  isTeacherOrAdmin: false,
  loginWithGoogle: async () => {},
  loginWithEmail: async () => ({ verified: false }),
  signUpWithEmail: async () => {},
  resendVerificationEmail: async () => {},
  refreshVerificationStatus: async () => false,
  sendUserPasswordReset: async () => {},
  changeMyPassword: async () => {},
  logout: async () => {},
  updateMyProfile: async () => {},
  deleteMyAccount: async () => {},
});

const PENDING_SIGNUP_PREFIX = 'bb_pending_signup_';

function readPendingSignup(uid: string): PendingSignupPayload | null {
  try {
    const raw =
      localStorage.getItem(`${PENDING_SIGNUP_PREFIX}${uid}`) ||
      localStorage.getItem(`${PENDING_SIGNUP_PREFIX}google_next`);
    if (!raw) return null;
    return JSON.parse(raw) as PendingSignupPayload;
  } catch {
    return null;
  }
}

function writePendingSignup(uid: string, payload: PendingSignupPayload) {
  try {
    localStorage.setItem(`${PENDING_SIGNUP_PREFIX}${uid}`, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

function clearPendingSignup(uid: string) {
  try {
    localStorage.removeItem(`${PENDING_SIGNUP_PREFIX}${uid}`);
    localStorage.removeItem(`${PENDING_SIGNUP_PREFIX}google_next`);
  } catch {
    // Ignore storage errors
  }
}

function formatAuthError(err: unknown, fallback: string): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please Sign In or reset your password.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in must be enabled in Firebase Console (Authentication → Sign-in method).';
    default:
      return err instanceof Error ? err.message : fallback;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const syncProfileForUser = useCallback(async (firebaseUser: User | null) => {
    setUser(firebaseUser);
    if (!firebaseUser) {
      setProfile(null);
      setAuthReady(true);
      return;
    }

    // Require email verification before writing/reading protected Firestore user docs
    if (!firebaseUser.emailVerified) {
      setProfile(null);
      setAuthReady(true);
      return;
    }

    const userPath = `users/${firebaseUser.uid}`;
    const userRef = doc(db, 'users', firebaseUser.uid);

    try {
      let teacherInvite: {
        displayName?: string;
        allowedStandards?: string[];
        allowedBoards?: string[];
        allowedSections?: TeacherSection[];
        active?: boolean;
      } | null = null;
      if (firebaseUser.email) {
        try {
          const inviteSnap = await getDoc(doc(db, 'teacher_accounts', firebaseUser.email.toLowerCase()));
          if (inviteSnap.exists()) {
            teacherInvite = inviteSnap.data() as {
              displayName?: string;
              allowedStandards?: string[];
              allowedBoards?: string[];
              allowedSections?: TeacherSection[];
              active?: boolean;
            };
          }
        } catch {
          // No invite or inaccessible
        }
      }

      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const existingProfile = snap.data() as UserProfile;
        const isBootstrap =
          firebaseUser.emailVerified && firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL;
        const isNotHeld = !existingProfile.status || existingProfile.status === 'approved';

        if (
          !isBootstrap &&
          isNotHeld &&
          existingProfile.role !== 'admin' &&
          teacherInvite?.active &&
          Array.isArray(teacherInvite.allowedStandards)
        ) {
          const sameRole = existingProfile.role === 'teacher';
          const sameStandards =
            JSON.stringify(existingProfile.allowedStandards || []) ===
            JSON.stringify(teacherInvite.allowedStandards);
          const sameBoards =
            JSON.stringify(existingProfile.allowedBoards || []) ===
            JSON.stringify(teacherInvite.allowedBoards || []);
          const sameSections =
            JSON.stringify(existingProfile.allowedSections || []) ===
            JSON.stringify(teacherInvite.allowedSections || []);
          if (!sameRole || !sameStandards || !sameBoards || !sameSections) {
            const inviteUpdates: Record<string, unknown> = {
              role: 'teacher',
              allowedStandards: teacherInvite.allowedStandards,
              updatedAt: serverTimestamp(),
            };
            if (Array.isArray(teacherInvite.allowedBoards)) {
              inviteUpdates.allowedBoards = teacherInvite.allowedBoards;
            }
            if (Array.isArray(teacherInvite.allowedSections)) {
              inviteUpdates.allowedSections = teacherInvite.allowedSections;
            }
            await updateDoc(userRef, inviteUpdates);
            setProfile({
              ...existingProfile,
              role: 'teacher',
              allowedStandards: teacherInvite.allowedStandards,
              ...(Array.isArray(teacherInvite.allowedBoards)
                ? { allowedBoards: teacherInvite.allowedBoards }
                : {}),
              ...(Array.isArray(teacherInvite.allowedSections)
                ? { allowedSections: teacherInvite.allowedSections }
                : {}),
            });
            return;
          }
        }
        clearPendingSignup(firebaseUser.uid);
        setProfile(existingProfile);
      } else {
        const isBootstrap =
          firebaseUser.emailVerified && firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL;
        const hasInvite = Boolean(
          teacherInvite?.active && Array.isArray(teacherInvite.allowedStandards)
        );
        const pending = readPendingSignup(firebaseUser.uid);

        let initialRole: UserRole = 'student';
        let initialStatus: AccountStatus = 'approved';
        let requestedRole: UserRole | undefined = pending?.requestedRole;

        if (isBootstrap) {
          initialRole = 'admin';
          initialStatus = 'approved';
        } else if (hasInvite) {
          initialRole = 'teacher';
          initialStatus = 'approved';
        } else if (pending) {
          if (pending.requestedRole === 'parent') {
            initialRole = 'parent';
            initialStatus = 'pending';
          } else if (pending.requestedRole === 'teacher' || pending.requestedRole === 'admin') {
            // Security invariant: unapproved Teacher/Admin registrations remain student + pending until Admin approves
            initialRole = 'student';
            initialStatus = 'pending';
          } else {
            initialRole = 'student';
            initialStatus = 'approved';
          }
        }

        const newProfile: Record<string, unknown> = {
          uid: firebaseUser.uid,
          email: (firebaseUser.email || 'user@brainbuzzpakistan.app').slice(0, 256),
          displayName: (
            (hasInvite && teacherInvite?.displayName) ||
            pending?.displayName ||
            firebaseUser.displayName ||
            'BrainBuzzPakistan Learner'
          ).slice(0, 120),
          role: initialRole,
          status: initialStatus,
          board: (pending?.board || 'Federal Board').slice(0, 80),
          grade: (
            (hasInvite && teacherInvite?.allowedStandards?.[0]) ||
            pending?.grade ||
            'Grade 10'
          ).slice(0, 40),
          preferredLanguage: 'English',
          parentEmail: '',
          parentName: '',
          notifyParent: false,
          photoURL: (firebaseUser.photoURL || '').slice(0, 512),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        if (requestedRole) {
          newProfile.requestedRole = requestedRole;
        }
        if (hasInvite && teacherInvite?.allowedStandards) {
          newProfile.allowedStandards = teacherInvite.allowedStandards;
          if (Array.isArray(teacherInvite.allowedBoards)) {
            newProfile.allowedBoards = teacherInvite.allowedBoards;
          }
          if (Array.isArray(teacherInvite.allowedSections)) {
            newProfile.allowedSections = teacherInvite.allowedSections;
          }
        }

        await setDoc(userRef, newProfile);
        clearPendingSignup(firebaseUser.uid);
        const createdSnap = await getDoc(userRef);
        setProfile((createdSnap.data() as UserProfile) || (newProfile as unknown as UserProfile));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, userPath);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      void syncProfileForUser(firebaseUser);
    });
    return unsub;
  }, [syncProfileForUser]);

  const loginWithGoogle = async (pendingRoleInfo?: PendingSignupPayload) => {
    setAuthError('');
    setSigningIn(true);
    try {
      if (pendingRoleInfo) {
        writePendingSignup('google_next', pendingRoleInfo);
      } else {
        clearPendingSignup('google_next');
      }
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      clearPendingSignup('google_next');
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const loginWithEmail = async (email: string, password: string): Promise<{ verified: boolean }> => {
    setAuthError('');
    setSigningIn(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!cred.user.emailVerified) {
        setUser(cred.user);
        setProfile(null);
        return { verified: false };
      }
      await cred.user.getIdToken(true);
      await syncProfileForUser(cred.user);
      return { verified: true };
    } catch (err: unknown) {
      const msg = formatAuthError(err, 'Unable to sign in with email and password.');
      setAuthError(msg);
      throw new Error(msg);
    } finally {
      setSigningIn(false);
    }
  };

  const signUpWithEmail = async (input: SignUpWithEmailInput) => {
    setAuthError('');
    setSigningIn(true);
    try {
      const cleanName = input.displayName.trim().slice(0, 120);
      const cleanEmail = input.email.trim();
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, input.password);
      if (cleanName) {
        await updateProfile(cred.user, { displayName: cleanName });
      }
      writePendingSignup(cred.user.uid, {
        displayName: cleanName || 'BrainBuzzPakistan User',
        requestedRole: input.role,
        board: input.board.trim() || 'Federal Board',
        grade: input.grade.trim() || 'Grade 10',
      });
      await sendEmailVerification(cred.user);
      setUser(cred.user);
      setProfile(null);
    } catch (err: unknown) {
      const msg = formatAuthError(err, 'Unable to create account.');
      setAuthError(msg);
      throw new Error(msg);
    } finally {
      setSigningIn(false);
    }
  };

  const resendVerificationEmail = async () => {
    const current = auth.currentUser;
    if (!current) throw new Error('Sign in first to resend verification email.');
    setAuthError('');
    try {
      await sendEmailVerification(current);
    } catch (err: unknown) {
      const msg = formatAuthError(err, 'Unable to resend verification email.');
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  const refreshVerificationStatus = async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current) return false;
    setAuthError('');
    setSigningIn(true);
    try {
      await reload(current);
      if (current.emailVerified) {
        await current.getIdToken(true);
        await syncProfileForUser(current);
        return true;
      }
      return false;
    } catch (err: unknown) {
      const msg = formatAuthError(err, 'Unable to check verification status.');
      setAuthError(msg);
      return false;
    } finally {
      setSigningIn(false);
    }
  };

  const sendUserPasswordReset = async (email: string) => {
    setAuthError('');
    const cleanEmail = email.trim();
    if (!cleanEmail) throw new Error('Please enter an email address.');
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
    } catch (err: unknown) {
      const msg = formatAuthError(err, 'Unable to send password reset email.');
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  const changeMyPassword = async (currentPassword: string, newPassword: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) {
      throw new Error('Please sign in with your email account first.');
    }
    if (newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }
    try {
      const cred = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, cred);
      await updatePassword(currentUser, newPassword);
    } catch (err: unknown) {
      throw new Error(formatAuthError(err, 'Unable to update password.'));
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    setAuthError('');
  };

  const updateMyProfile = async (updates: {
    displayName: string;
    board: string;
    grade: string;
    preferredLanguage?: 'English' | 'Urdu';
    parentEmail: string;
    parentName: string;
    notifyParent: boolean;
    schoolName?: string;
    studentWhatsapp?: string;
    guardianWhatsapp?: string;
    sessionYear?: string;
    paymentMethod?: PaymentMethod | '';
    paymentReference?: string;
    studentFormCompleted?: boolean;
  }) => {
    if (!user || !profile) return;
    const path = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);
    const nextPaymentMethod =
      updates.paymentMethod !== undefined
        ? updates.paymentMethod
        : profile.paymentMethod || '';
    const payload: Record<string, unknown> = {
      displayName: updates.displayName.trim().slice(0, 120) || profile.displayName,
      board: updates.board.trim().slice(0, 80) || 'Federal Board',
      grade: updates.grade.trim().slice(0, 40) || 'Grade 10',
      preferredLanguage: updates.preferredLanguage || profile.preferredLanguage || 'English',
      parentEmail: updates.parentEmail.trim().slice(0, 256),
      parentName: updates.parentName.trim().slice(0, 120),
      notifyParent: Boolean(updates.notifyParent),
      schoolName: (updates.schoolName !== undefined ? updates.schoolName : profile.schoolName || '')
        .trim()
        .slice(0, 150),
      studentWhatsapp: (
        updates.studentWhatsapp !== undefined ? updates.studentWhatsapp : profile.studentWhatsapp || ''
      )
        .trim()
        .slice(0, 30),
      guardianWhatsapp: (
        updates.guardianWhatsapp !== undefined ? updates.guardianWhatsapp : profile.guardianWhatsapp || ''
      )
        .trim()
        .slice(0, 30),
      sessionYear: (
        updates.sessionYear !== undefined ? updates.sessionYear : profile.sessionYear || ''
      )
        .trim()
        .slice(0, 30),
      paymentMethod: nextPaymentMethod,
      paymentReference: (
        updates.paymentReference !== undefined ? updates.paymentReference : profile.paymentReference || ''
      )
        .trim()
        .slice(0, 100),
      studentFormCompleted:
        updates.studentFormCompleted !== undefined
          ? Boolean(updates.studentFormCompleted)
          : Boolean(profile.studentFormCompleted),
      updatedAt: serverTimestamp(),
    };
    try {
      await updateDoc(ref, payload);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              ...(payload as Partial<UserProfile>),
            }
          : prev
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteMyAccount = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('Please sign in first to delete your account.');

    try {
      const attemptsSnap = await getDocs(
        query(collection(db, 'quiz_attempts'), where('studentId', '==', currentUser.uid))
      );
      await Promise.all(attemptsSnap.docs.map((d) => deleteDoc(d.ref)));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'quiz_attempts');
    }

    try {
      const bookmarksSnap = await getDocs(collection(db, 'users', currentUser.uid, 'bookmarks'));
      await Promise.all(bookmarksSnap.docs.map((d) => deleteDoc(d.ref)));
    } catch {
      // Ignore if bookmarks subcollection does not exist
    }

    try {
      await deleteDoc(doc(db, 'leaderboard', currentUser.uid));
    } catch {
      // Ignore if no leaderboard entry exists
    }

    try {
      await deleteDoc(doc(db, 'users', currentUser.uid));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${currentUser.uid}`);
    }

    try {
      await deleteUser(currentUser);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/requires-recent-login') {
        const hasGoogle = currentUser.providerData.some((p) => p.providerId === 'google.com');
        if (hasGoogle) {
          await reauthenticateWithPopup(currentUser, googleProvider);
          await deleteUser(currentUser);
        } else {
          throw new Error('For security, please sign out and sign in again before deleting your account.');
        }
      } else {
        throw err;
      }
    }

    setProfile(null);
    setUser(null);
  };

  const accountStatus: AccountStatus = profile?.status || 'approved';
  const isAccountApproved = Boolean(profile) && accountStatus === 'approved';
  const isAdmin =
    isAccountApproved &&
    (profile?.role === 'admin' || (Boolean(user?.emailVerified) && user?.email === BOOTSTRAP_ADMIN_EMAIL));
  const isTeacherOrAdmin = isAccountApproved && (isAdmin || profile?.role === 'teacher');

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        signingIn,
        authError,
        accountStatus,
        isAccountApproved,
        isAdmin,
        isTeacherOrAdmin,
        loginWithGoogle,
        loginWithEmail,
        signUpWithEmail,
        resendVerificationEmail,
        refreshVerificationStatus,
        sendUserPasswordReset,
        changeMyPassword,
        logout,
        updateMyProfile,
        deleteMyAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  return useContext(AuthContext);
}
