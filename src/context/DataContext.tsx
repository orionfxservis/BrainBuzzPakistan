import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import { SEED_PAPERS, SEED_QUESTIONS } from '../data/syllabusData';
import type {
  ClassPaper,
  Difficulty,
  McqOption,
  PaperSection,
  PaperType,
  ParentNotification,
  Question,
  QuestionLanguage,
  QuizAttempt,
  QuizAttemptItem,
  TeacherAccount,
  UserProfile,
  UserRole,
} from '../types';
import { useAuth } from './AuthContext';

interface CreateQuestionInput {
  board: string;
  grade: string;
  subject: string;
  difficulty: Difficulty;
  language?: QuestionLanguage;
  questionText: string;
  options: McqOption[];
  explanation: string;
  marks: number;
  isPublished: boolean;
}

interface CreatePaperInput {
  title: string;
  board: string;
  grade: string;
  subject: string;
  year: string;
  paperType: PaperType;
  durationMinutes: number;
  totalMarks: number;
  sections: PaperSection[];
  isPublished: boolean;
}

interface DataContextValue {
  questions: Question[];
  papers: ClassPaper[];
  attempts: QuizAttempt[];
  notifications: ParentNotification[];
  allUsers: UserProfile[];
  teacherAccounts: TeacherAccount[];
  loadingData: boolean;
  refreshData: () => Promise<void>;
  addQuestion: (input: CreateQuestionInput) => Promise<void>;
  deleteQuestion: (id: string) => Promise<void>;
  addClassPaper: (input: CreatePaperInput) => Promise<void>;
  deleteClassPaper: (id: string) => Promise<void>;
  submitQuizAttempt: (params: {
    title: string;
    board: string;
    grade: string;
    subject: string;
    durationSeconds: number;
    items: QuizAttemptItem[];
  }) => Promise<QuizAttempt | null>;
  gradeAttempt: (params: {
    attempt: QuizAttempt;
    teacherMarks: number;
    teacherFeedback: string;
    updatedItems?: QuizAttemptItem[];
    notifyParentNow?: boolean;
  }) => Promise<{ emailMessage?: string }>;
  sendParentNotification: (params: {
    attempt: QuizAttempt;
    overrideParentEmail?: string;
    customFeedback?: string;
  }) => Promise<{ deliveryStatus: string; message: string }>;
  updateUserRole: (uid: string, role: UserRole, allowedStandards?: string[]) => Promise<void>;
  createTeacherAccount: (input: {
    email: string;
    displayName: string;
    allowedStandards: string[];
    allowedBoards: string[];
  }) => Promise<void>;
  updateTeacherAccount: (input: {
    email: string;
    displayName: string;
    allowedStandards: string[];
    allowedBoards: string[];
    active: boolean;
  }) => Promise<void>;
  deleteTeacherAccount: (email: string) => Promise<void>;
}

const DataContext = createContext<DataContextValue>({
  questions: SEED_QUESTIONS,
  papers: SEED_PAPERS,
  attempts: [],
  notifications: [],
  allUsers: [],
  teacherAccounts: [],
  loadingData: false,
  refreshData: async () => {},
  addQuestion: async () => {},
  deleteQuestion: async () => {},
  addClassPaper: async () => {},
  deleteClassPaper: async () => {},
  submitQuizAttempt: async () => null,
  gradeAttempt: async () => ({}),
  sendParentNotification: async () => ({ deliveryStatus: 'logged_no_smtp', message: '' }),
  updateUserRole: async () => {},
  createTeacherAccount: async () => {},
  updateTeacherAccount: async () => {},
  deleteTeacherAccount: async () => {},
});

function toMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'number') return ts;
  if (
    typeof ts === 'object' &&
    ts !== null &&
    'toMillis' in ts &&
    typeof (ts as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, authReady, isAdmin, isTeacherOrAdmin } = useAuth();
  const [liveQuestions, setLiveQuestions] = useState<Question[]>([]);
  const [livePapers, setLivePapers] = useState<ClassPaper[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [notifications, setNotifications] = useState<ParentNotification[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [teacherAccounts, setTeacherAccounts] = useState<TeacherAccount[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const refreshData = useCallback(async () => {
    setLoadingData(true);
    try {
      // 1. Load questions
      try {
        const qQuery = isTeacherOrAdmin
          ? query(collection(db, 'questions'), limit(500))
          : query(collection(db, 'questions'), where('isPublished', '==', true), limit(500));
        const qSnap = await getDocs(qQuery);
        const rows = qSnap.docs.map((d) => ({ ...(d.data() as Omit<Question, 'id'>), id: d.id }));
        rows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setLiveQuestions(rows);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'questions');
      }

      // 2. Load class papers
      try {
        const pQuery = isTeacherOrAdmin
          ? query(collection(db, 'class_papers'), limit(100))
          : query(collection(db, 'class_papers'), where('isPublished', '==', true), limit(100));
        const pSnap = await getDocs(pQuery);
        const rows = pSnap.docs.map((d) => ({ ...(d.data() as Omit<ClassPaper, 'id'>), id: d.id }));
        rows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setLivePapers(rows);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'class_papers');
      }

      // 3. Authenticated collections
      if (user) {
        try {
          const aQuery = isTeacherOrAdmin
            ? query(collection(db, 'quiz_attempts'), limit(100))
            : query(collection(db, 'quiz_attempts'), where('studentId', '==', user.uid), limit(60));
          const aSnap = await getDocs(aQuery);
          const rows = aSnap.docs.map((d) => ({ ...(d.data() as Omit<QuizAttempt, 'id'>), id: d.id }));
          rows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          setAttempts(rows);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'quiz_attempts');
        }

        try {
          const nQuery = isTeacherOrAdmin
            ? query(collection(db, 'notifications'), limit(80))
            : query(collection(db, 'notifications'), where('studentId', '==', user.uid), limit(50));
          const nSnap = await getDocs(nQuery);
          const rows = nSnap.docs.map((d) => ({ ...(d.data() as Omit<ParentNotification, 'id'>), id: d.id }));
          rows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          setNotifications(rows);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'notifications');
        }

        if (isAdmin) {
          try {
            const uSnap = await getDocs(query(collection(db, 'users'), limit(100)));
            const uRows = uSnap.docs.map((d) => d.data() as UserProfile);
            setAllUsers(uRows);
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, 'users');
          }

          try {
            const tSnap = await getDocs(query(collection(db, 'teacher_accounts'), limit(100)));
            const tRows = tSnap.docs.map((d) => ({ ...(d.data() as Omit<TeacherAccount, 'id'>), id: d.id }));
            setTeacherAccounts(tRows);
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, 'teacher_accounts');
          }
        } else {
          setAllUsers([]);
          setTeacherAccounts([]);
        }
      } else {
        setAttempts([]);
        setNotifications([]);
        setAllUsers([]);
        setTeacherAccounts([]);
      }
    } finally {
      setLoadingData(false);
    }
  }, [user, isAdmin, isTeacherOrAdmin]);

  useEffect(() => {
    if (!authReady) return;
    refreshData();
  }, [authReady, refreshData]);

  const questions = useMemo(() => [...liveQuestions, ...SEED_QUESTIONS], [liveQuestions]);
  const papers = useMemo(() => [...livePapers, ...SEED_PAPERS], [livePapers]);

  const addQuestion = async (input: CreateQuestionInput) => {
    if (!user || !profile) throw new Error('Sign in required.');
    const payload = {
      authorId: user.uid,
      authorName: profile.displayName.slice(0, 120),
      board: input.board.trim().slice(0, 80),
      grade: input.grade.trim().slice(0, 40),
      subject: input.subject.trim().slice(0, 80),
      difficulty: input.difficulty,
      language: input.language || 'English',
      questionText: input.questionText.trim().slice(0, 1500),
      options: input.options.slice(0, 5).map((o) => ({
        text: o.text.trim().slice(0, 400),
        isCorrect: Boolean(o.isCorrect),
      })),
      explanation: input.explanation.trim().slice(0, 2000),
      marks: Math.max(1, Math.min(20, Number(input.marks) || 1)),
      isPublished: Boolean(input.isPublished),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await addDoc(collection(db, 'questions'), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'questions');
    }
  };

  const deleteQuestion = async (id: string) => {
    if (id.startsWith('seed_')) return;
    try {
      await deleteDoc(doc(db, 'questions', id));
      setLiveQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `questions/${id}`);
    }
  };

  const addClassPaper = async (input: CreatePaperInput) => {
    if (!user) throw new Error('Sign in required.');
    const payload = {
      title: input.title.trim().slice(0, 200),
      board: input.board.trim().slice(0, 80),
      grade: input.grade.trim().slice(0, 40),
      subject: input.subject.trim().slice(0, 80),
      year: input.year.trim().slice(0, 20),
      paperType: input.paperType,
      durationMinutes: Math.max(5, Math.min(360, Number(input.durationMinutes) || 120)),
      totalMarks: Math.max(5, Math.min(500, Number(input.totalMarks) || 75)),
      sections: input.sections.slice(0, 20).map((s) => ({
        heading: s.heading.trim().slice(0, 160),
        instructions: s.instructions.trim().slice(0, 400),
        items: s.items.slice(0, 30).map((it) => it.trim().slice(0, 400)).filter(Boolean),
      })),
      authorId: user.uid,
      isPublished: Boolean(input.isPublished),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await addDoc(collection(db, 'class_papers'), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'class_papers');
    }
  };

  const deleteClassPaper = async (id: string) => {
    if (id.startsWith('paper_')) return;
    try {
      await deleteDoc(doc(db, 'class_papers', id));
      setLivePapers((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `class_papers/${id}`);
    }
  };

  const sendParentNotification = async (params: {
    attempt: QuizAttempt;
    overrideParentEmail?: string;
    customFeedback?: string;
  }) => {
    if (!user) throw new Error('Authentication required.');
    const targetEmail = (params.overrideParentEmail || params.attempt.parentEmail || profile?.parentEmail || '').trim();
    if (!targetEmail) {
      return { deliveryStatus: 'failed', message: 'No parent email configured for this student.' };
    }

    const finalScore = params.attempt.teacherReviewed
      ? params.attempt.teacherMarks
      : params.attempt.autoScore;
    const scoreText = `${finalScore}/${params.attempt.maxScore} (${params.attempt.percentage}%)`;

    let deliveryStatus: 'sent_smtp' | 'logged_no_smtp' | 'failed' = 'logged_no_smtp';
    let serverMessage = 'Grade alert logged.';

    try {
      const idToken = await user.getIdToken();
      const resp = await fetch('/api/notify-parent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          parentEmail: targetEmail,
          studentName: params.attempt.studentName,
          quizTitle: params.attempt.title,
          board: params.attempt.board,
          grade: params.attempt.grade,
          scoreText,
          teacherFeedback: params.customFeedback ?? params.attempt.teacherFeedback,
        }),
      });
      const json = (await resp.json()) as {
        ok?: boolean;
        deliveryStatus?: 'sent_smtp' | 'logged_no_smtp' | 'failed';
        message?: string;
        error?: string;
      };
      deliveryStatus = json.deliveryStatus || (resp.ok ? 'logged_no_smtp' : 'failed');
      serverMessage = json.message || json.error || serverMessage;
    } catch {
      deliveryStatus = 'failed';
      serverMessage = 'Unable to reach notification server.';
    }

    const notifPayload = {
      studentId: params.attempt.studentId,
      studentName: params.attempt.studentName.slice(0, 120),
      parentEmail: targetEmail.slice(0, 256),
      attemptId: params.attempt.id,
      quizTitle: params.attempt.title.slice(0, 200),
      scoreText: scoreText.slice(0, 80),
      teacherFeedback: (params.customFeedback ?? params.attempt.teacherFeedback ?? '').slice(0, 1000),
      deliveryStatus,
      sentByUid: user.uid,
      createdAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, 'notifications'), notifPayload);
      if (params.attempt.id && !params.attempt.parentNotified) {
        await updateDoc(doc(db, 'quiz_attempts', params.attempt.id), {
          parentNotified: true,
          updatedAt: serverTimestamp(),
        });
      }
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'notifications');
    }

    return { deliveryStatus, message: serverMessage };
  };

  const submitQuizAttempt = async (params: {
    title: string;
    board: string;
    grade: string;
    subject: string;
    durationSeconds: number;
    items: QuizAttemptItem[];
  }): Promise<QuizAttempt | null> => {
    if (!user || !profile) return null;

    const boundedItems = params.items.slice(0, 60);
    const totalQuestions = boundedItems.length;
    const correctCount = boundedItems.filter((i) => i.isCorrect).length;
    const autoScore = boundedItems.reduce((acc, i) => acc + i.marksAwarded, 0);
    const maxScore = Math.max(1, boundedItems.reduce((acc, i) => acc + i.maxMarks, 0));
    const percentage = Math.min(100, Math.max(0, Math.round((autoScore / maxScore) * 100)));

    const payload = {
      studentId: user.uid,
      studentName: profile.displayName.slice(0, 120),
      studentEmail: profile.email.slice(0, 256),
      parentEmail: (profile.parentEmail || '').slice(0, 256),
      title: params.title.slice(0, 200),
      board: params.board.slice(0, 80),
      grade: params.grade.slice(0, 40),
      subject: params.subject.slice(0, 80),
      totalQuestions,
      correctCount,
      autoScore,
      maxScore,
      percentage,
      durationSeconds: Math.max(0, Math.round(params.durationSeconds)),
      teacherReviewed: false,
      teacherMarks: autoScore,
      teacherFeedback: '',
      parentNotified: false,
      status: 'auto_graded' as const,
      items: boundedItems,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const ref = await addDoc(collection(db, 'quiz_attempts'), payload);
      const saved: QuizAttempt = { ...payload, id: ref.id };

      if (profile.notifyParent && profile.parentEmail) {
        await sendParentNotification({ attempt: saved });
      } else {
        await refreshData();
      }
      return saved;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'quiz_attempts');
    }
  };

  const gradeAttempt = async (params: {
    attempt: QuizAttempt;
    teacherMarks: number;
    teacherFeedback: string;
    updatedItems?: QuizAttemptItem[];
    notifyParentNow?: boolean;
  }) => {
    if (!user || !profile) return {};
    const itemsToSave = params.updatedItems || params.attempt.items;
    const boundedMarks = Math.max(0, Math.min(params.attempt.maxScore, Number(params.teacherMarks)));
    const newPercentage = Math.min(
      100,
      Math.max(0, Math.round((boundedMarks / Math.max(1, params.attempt.maxScore)) * 100))
    );

    const path = `quiz_attempts/${params.attempt.id}`;
    try {
      await updateDoc(doc(db, 'quiz_attempts', params.attempt.id), {
        teacherReviewed: true,
        teacherMarks: boundedMarks,
        teacherFeedback: params.teacherFeedback.trim().slice(0, 1000),
        gradedBy: user.uid,
        gradedByName: profile.displayName.slice(0, 120),
        status: 'teacher_reviewed',
        percentage: newPercentage,
        items: itemsToSave,
        parentNotified:
          params.attempt.parentNotified || Boolean(params.notifyParentNow && params.attempt.parentEmail),
        updatedAt: serverTimestamp(),
      });

      let emailMessage: string | undefined;
      if (params.notifyParentNow && params.attempt.parentEmail) {
        const updatedAttempt: QuizAttempt = {
          ...params.attempt,
          teacherReviewed: true,
          teacherMarks: boundedMarks,
          teacherFeedback: params.teacherFeedback,
          percentage: newPercentage,
          items: itemsToSave,
        };
        const res = await sendParentNotification({
          attempt: updatedAttempt,
          customFeedback: params.teacherFeedback,
        });
        emailMessage = res.message;
      } else {
        await refreshData();
      }

      return { emailMessage };
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const updateUserRole = async (uid: string, role: UserRole, allowedStandards?: string[]) => {
    const path = `users/${uid}`;
    const updates: Record<string, unknown> = {
      role,
      updatedAt: serverTimestamp(),
    };
    if (allowedStandards) {
      updates.allowedStandards = allowedStandards.slice(0, 20);
    }
    try {
      await updateDoc(doc(db, 'users', uid), updates);
      setAllUsers((prev) =>
        prev.map((u) =>
          u.uid === uid
            ? { ...u, role, ...(allowedStandards ? { allowedStandards } : {}) }
            : u
        )
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const createTeacherAccount = async (input: {
    email: string;
    displayName: string;
    allowedStandards: string[];
    allowedBoards: string[];
  }) => {
    if (!user) throw new Error('Admin sign in required.');
    const normalizedEmail = input.email.trim().toLowerCase().slice(0, 254);
    if (!/^[a-zA-Z0-9_.+\-@]+$/.test(normalizedEmail) || !normalizedEmail.includes('@')) {
      throw new Error('Please enter a valid teacher email address.');
    }
    if (input.allowedStandards.length === 0) {
      throw new Error('Assign at least one Standard / Grade for this teacher.');
    }

    const payload = {
      email: normalizedEmail,
      displayName: input.displayName.trim().slice(0, 120) || 'Teacher',
      allowedStandards: input.allowedStandards.slice(0, 20),
      allowedBoards: (input.allowedBoards.length ? input.allowedBoards : ['All Boards']).slice(0, 10),
      active: true,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'teacher_accounts', normalizedEmail), payload);
      // Sync existing user record if already registered
      const matchingUser = allUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (matchingUser && matchingUser.role !== 'admin') {
        await updateDoc(doc(db, 'users', matchingUser.uid), {
          role: 'teacher',
          allowedStandards: payload.allowedStandards,
          updatedAt: serverTimestamp(),
        });
      }
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `teacher_accounts/${normalizedEmail}`);
    }
  };

  const updateTeacherAccount = async (input: {
    email: string;
    displayName: string;
    allowedStandards: string[];
    allowedBoards: string[];
    active: boolean;
  }) => {
    const normalizedEmail = input.email.trim().toLowerCase();
    const path = `teacher_accounts/${normalizedEmail}`;
    try {
      await updateDoc(doc(db, 'teacher_accounts', normalizedEmail), {
        displayName: input.displayName.trim().slice(0, 120),
        allowedStandards: input.allowedStandards.slice(0, 20),
        allowedBoards: input.allowedBoards.slice(0, 10),
        active: Boolean(input.active),
        updatedAt: serverTimestamp(),
      });
      const matchingUser = allUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (matchingUser && matchingUser.role !== 'admin') {
        await updateDoc(doc(db, 'users', matchingUser.uid), {
          role: input.active ? 'teacher' : 'student',
          allowedStandards: input.allowedStandards.slice(0, 20),
          updatedAt: serverTimestamp(),
        });
      }
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteTeacherAccount = async (email: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      await deleteDoc(doc(db, 'teacher_accounts', normalizedEmail));
      setTeacherAccounts((prev) => prev.filter((t) => t.email !== normalizedEmail));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `teacher_accounts/${normalizedEmail}`);
    }
  };

  return (
    <DataContext.Provider
      value={{
        questions,
        papers,
        attempts,
        notifications,
        allUsers,
        teacherAccounts,
        loadingData,
        refreshData,
        addQuestion,
        deleteQuestion,
        addClassPaper,
        deleteClassPaper,
        submitQuizAttempt,
        gradeAttempt,
        sendParentNotification,
        updateUserRole,
        createTeacherAccount,
        updateTeacherAccount,
        deleteTeacherAccount,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useData() {
  return useContext(DataContext);
}
