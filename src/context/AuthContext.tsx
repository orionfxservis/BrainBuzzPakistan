import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithPopup,
  signOut,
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
import type { UserProfile, UserRole } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  signingIn: boolean;
  authError: string;
  isAdmin: boolean;
  isTeacherOrAdmin: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateMyProfile: (updates: {
    displayName: string;
    board: string;
    grade: string;
    preferredLanguage?: 'English' | 'Urdu';
    parentEmail: string;
    parentName: string;
    notifyParent: boolean;
  }) => Promise<void>;
  deleteMyAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  authReady: false,
  signingIn: false,
  authError: '',
  isAdmin: false,
  isTeacherOrAdmin: false,
  loginWithGoogle: async () => {},
  logout: async () => {},
  updateMyProfile: async () => {},
  deleteMyAccount: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setAuthReady(true);
        return;
      }

      const userPath = `users/${firebaseUser.uid}`;
      const userRef = doc(db, 'users', firebaseUser.uid);

      try {
        let teacherInvite: { displayName?: string; allowedStandards?: string[]; active?: boolean } | null = null;
        if (firebaseUser.emailVerified && firebaseUser.email) {
          try {
            const inviteSnap = await getDoc(doc(db, 'teacher_accounts', firebaseUser.email.toLowerCase()));
            if (inviteSnap.exists()) {
              teacherInvite = inviteSnap.data() as {
                displayName?: string;
                allowedStandards?: string[];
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
            firebaseUser.emailVerified &&
            firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL;

          if (
            !isBootstrap &&
            existingProfile.role !== 'admin' &&
            teacherInvite?.active &&
            Array.isArray(teacherInvite.allowedStandards)
          ) {
            const sameRole = existingProfile.role === 'teacher';
            const sameStandards =
              JSON.stringify(existingProfile.allowedStandards || []) ===
              JSON.stringify(teacherInvite.allowedStandards);
            if (!sameRole || !sameStandards) {
              await updateDoc(userRef, {
                role: 'teacher',
                allowedStandards: teacherInvite.allowedStandards,
                updatedAt: serverTimestamp(),
              });
              setProfile({
                ...existingProfile,
                role: 'teacher',
                allowedStandards: teacherInvite.allowedStandards,
              });
              return;
            }
          }
          setProfile(existingProfile);
        } else {
          const isBootstrap =
            firebaseUser.emailVerified &&
            firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL;
          const hasInvite = Boolean(teacherInvite?.active && Array.isArray(teacherInvite.allowedStandards));
          const initialRole: UserRole = isBootstrap ? 'admin' : hasInvite ? 'teacher' : 'student';

          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: (firebaseUser.email || 'user@brainbuzzpakistan.app').slice(0, 256),
            displayName: (
              (hasInvite && teacherInvite?.displayName) ||
              firebaseUser.displayName ||
              'BrainBuzzPakistan Learner'
            ).slice(0, 120),
            role: initialRole,
            board: 'Federal Board',
            grade: hasInvite && teacherInvite?.allowedStandards?.[0] ? teacherInvite.allowedStandards[0] : 'Grade 10',
            preferredLanguage: 'English',
            ...(hasInvite ? { allowedStandards: teacherInvite?.allowedStandards } : {}),
            parentEmail: '',
            parentName: '',
            notifyParent: false,
            photoURL: (firebaseUser.photoURL || '').slice(0, 512),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          const createdSnap = await getDoc(userRef);
          setProfile((createdSnap.data() as UserProfile) || newProfile);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, userPath);
      } finally {
        setAuthReady(true);
      }
    });

    return unsub;
  }, []);

  const loginWithGoogle = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
  };

  const updateMyProfile = async (updates: {
    displayName: string;
    board: string;
    grade: string;
    preferredLanguage?: 'English' | 'Urdu';
    parentEmail: string;
    parentName: string;
    notifyParent: boolean;
  }) => {
    if (!user || !profile) return;
    const path = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);
    const payload = {
      displayName: updates.displayName.trim().slice(0, 120) || profile.displayName,
      board: updates.board.trim().slice(0, 80) || 'Federal Board',
      grade: updates.grade.trim().slice(0, 40) || 'Grade 10',
      preferredLanguage: updates.preferredLanguage || profile.preferredLanguage || 'English',
      parentEmail: updates.parentEmail.trim().slice(0, 256),
      parentName: updates.parentName.trim().slice(0, 120),
      notifyParent: Boolean(updates.notifyParent),
      updatedAt: serverTimestamp(),
    };
    try {
      await updateDoc(ref, payload);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              ...payload,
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

    // Delete student's own quiz attempts first
    try {
      const attemptsSnap = await getDocs(
        query(collection(db, 'quiz_attempts'), where('studentId', '==', currentUser.uid))
      );
      await Promise.all(attemptsSnap.docs.map((d) => deleteDoc(d.ref)));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'quiz_attempts');
    }

    // Delete student's own bookmarks subcollection
    try {
      const bookmarksSnap = await getDocs(collection(db, 'users', currentUser.uid, 'bookmarks'));
      await Promise.all(bookmarksSnap.docs.map((d) => deleteDoc(d.ref)));
    } catch {
      // Ignore if bookmarks subcollection does not exist
    }

    // Delete student's public leaderboard entry
    try {
      await deleteDoc(doc(db, 'leaderboard', currentUser.uid));
    } catch {
      // Ignore if no leaderboard entry exists
    }

    // Delete user profile document
    try {
      await deleteDoc(doc(db, 'users', currentUser.uid));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${currentUser.uid}`);
    }

    // Delete Firebase Auth account (reauthenticating if required by Firebase)
    try {
      await deleteUser(currentUser);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/requires-recent-login') {
        await reauthenticateWithPopup(currentUser, googleProvider);
        await deleteUser(currentUser);
      } else {
        throw err;
      }
    }

    setProfile(null);
    setUser(null);
  };

  const isAdmin = profile?.role === 'admin' || (Boolean(user?.emailVerified) && user?.email === BOOTSTRAP_ADMIN_EMAIL);
  const isTeacherOrAdmin = isAdmin || profile?.role === 'teacher';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        signingIn,
        authError,
        isAdmin,
        isTeacherOrAdmin,
        loginWithGoogle,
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
