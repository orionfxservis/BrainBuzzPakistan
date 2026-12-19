import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import { getAppBasePrefix } from '../lib/router';
import {
  SEED_BLOG_POSTS,
  SEED_PAPERS,
  SEED_QUESTIONS,
  SEED_STUDY_RESOURCES,
} from '../data/syllabusData';
import {
  ALL_TEACHER_SECTIONS,
  type AccountStatus,
  type BlogCategory,
  type BlogPost,
  type Bookmark,
  type ClassPaper,
  type ContactMessage,
  type Difficulty,
  type FinancePaymentMethod,
  type FinancePaymentTiming,
  type FinanceRecord,
  type FinanceRecordStatus,
  type FinanceRecordType,
  type LeaderboardEntry,
  type McqOption,
  type PaperCategory,
  type PaperSection,
  type PaperType,
  type ParentNotification,
  type PaymentConfig,
  type PaymentMethod,
  type Question,
  type QuestionLanguage,
  type QuizAttempt,
  type QuizAttemptItem,
  type ResourceType,
  type StudyResource,
  type TeacherAccount,
  type TeacherSection,
  type UserProfile,
  type UserRole,
} from '../types';
import { useAuth } from './AuthContext';

interface CreateQuestionInput {
  board: string;
  grade: string;
  subject: string;
  chapter?: string;
  difficulty: Difficulty;
  language?: QuestionLanguage;
  questionText: string;
  urduQuestionText?: string;
  options: McqOption[];
  explanation: string;
  urduExplanation?: string;
  marks: number;
  isPublished: boolean;
}

interface CreatePaperInput {
  title: string;
  paperCategory?: PaperCategory;
  board: string;
  grade: string;
  subject: string;
  year: string;
  paperType: PaperType;
  durationMinutes: number;
  totalMarks: number;
  sections: PaperSection[];
  fileUrl?: string;
  fileName?: string;
  isPublished: boolean;
}

interface CreateStudyResourceInput {
  title: string;
  board: string;
  grade: string;
  subject: string;
  chapter?: string;
  resourceType: ResourceType;
  language: QuestionLanguage;
  content: string;
  fileUrl?: string;
  fileName?: string;
  isPublished: boolean;
}

interface CreateBlogPostInput {
  title: string;
  category: BlogCategory;
  language: QuestionLanguage;
  summary: string;
  content: string;
  isPublished: boolean;
}

export interface CreateFinanceRecordInput {
  recordType: FinanceRecordType;
  title: string;
  amount: number;
  paymentMethod: FinancePaymentMethod;
  sessionYear: string;
  recordDate: string;
  status: FinanceRecordStatus;
  personId?: string;
  personName?: string;
  grade?: string;
  category?: string;
  referenceNo?: string;
  notes?: string;
  paymentTiming?: FinancePaymentTiming;
  slipUrl?: string;
  slipFileName?: string;
}

export interface SubmitStudentFeeInput {
  studentName: string;
  grade: string;
  sessionYear: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentTiming: 'online_checkout' | 'deposit_slip';
  referenceNo?: string;
  slipUrl?: string;
  slipFileName?: string;
  notes?: string;
}

const DEFAULT_PAYMENT_CONFIG: PaymentConfig = {
  defaultSessionFee: 2500,
  jazzCashNumber: '',
  jazzCashTitle: 'BrainBuzz Pakistan',
  easypaisaNumber: '',
  easypaisaTitle: 'BrainBuzz Pakistan',
  bankName: '',
  bankAccountTitle: '',
  bankIban: '',
};

interface DataContextValue {
  questions: Question[];
  papers: ClassPaper[];
  studyResources: StudyResource[];
  blogPosts: BlogPost[];
  leaderboard: LeaderboardEntry[];
  bookmarks: Bookmark[];
  contactMessages: ContactMessage[];
  attempts: QuizAttempt[];
  notifications: ParentNotification[];
  allUsers: UserProfile[];
  teacherAccounts: TeacherAccount[];
  financeRecords: FinanceRecord[];
  paymentConfig: PaymentConfig;
  loadingData: boolean;
  refreshData: () => Promise<void>;
  addQuestion: (input: CreateQuestionInput) => Promise<void>;
  updateQuestion: (id: string, input: CreateQuestionInput) => Promise<void>;
  deleteQuestion: (id: string) => Promise<void>;
  addClassPaper: (input: CreatePaperInput) => Promise<void>;
  updateClassPaper: (id: string, input: CreatePaperInput) => Promise<void>;
  deleteClassPaper: (id: string) => Promise<void>;
  uploadClassPaperFile: (file: File) => Promise<{ fileUrl: string; fileName: string }>;
  addStudyResource: (input: CreateStudyResourceInput) => Promise<void>;
  updateStudyResource: (id: string, input: CreateStudyResourceInput) => Promise<void>;
  deleteStudyResource: (id: string) => Promise<void>;
  uploadResourceFile: (file: File) => Promise<{ fileUrl: string; fileName: string }>;
  addBlogPost: (input: CreateBlogPostInput) => Promise<void>;
  updateBlogPost: (id: string, input: CreateBlogPostInput) => Promise<void>;
  deleteBlogPost: (id: string) => Promise<void>;
  toggleBookmark: (question: Question) => Promise<boolean>;
  submitContactMessage: (input: {
    name: string;
    email: string;
    topic: string;
    message: string;
  }) => Promise<void>;
  updateContactMessageStatus: (id: string, status: 'new' | 'reviewed') => Promise<void>;
  deleteContactMessage: (id: string) => Promise<void>;
  recordDailyChallengeCompletion: (params: {
    correctCount: number;
    totalQuestions: number;
  }) => Promise<{ currentStreak: number; bestStreak: number; earnedPoints: number }>;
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
  updateUserManagement: (input: {
    uid: string;
    role: UserRole;
    status: AccountStatus;
    allowedStandards?: string[];
    allowedBoards?: string[];
    allowedSections?: TeacherSection[];
  }) => Promise<void>;
  deleteManagedUser: (targetUser: UserProfile) => Promise<void>;
  createTeacherAccount: (input: {
    email: string;
    displayName: string;
    allowedStandards: string[];
    allowedBoards: string[];
    allowedSections?: TeacherSection[];
  }) => Promise<void>;
  updateTeacherAccount: (input: {
    email: string;
    displayName: string;
    allowedStandards: string[];
    allowedBoards: string[];
    allowedSections?: TeacherSection[];
    active: boolean;
  }) => Promise<void>;
  deleteTeacherAccount: (email: string) => Promise<void>;
  addFinanceRecord: (input: CreateFinanceRecordInput) => Promise<void>;
  updateFinanceRecord: (id: string, input: CreateFinanceRecordInput) => Promise<void>;
  deleteFinanceRecord: (id: string) => Promise<void>;
  uploadDepositSlipFile: (file: File) => Promise<{ slipUrl: string; slipFileName: string }>;
  submitStudentFeeCollection: (input: SubmitStudentFeeInput) => Promise<void>;
  savePaymentConfig: (input: PaymentConfig) => Promise<void>;
}

const DataContext = createContext<DataContextValue>({
  questions: SEED_QUESTIONS,
  papers: SEED_PAPERS,
  studyResources: SEED_STUDY_RESOURCES,
  blogPosts: SEED_BLOG_POSTS,
  leaderboard: [],
  bookmarks: [],
  contactMessages: [],
  attempts: [],
  notifications: [],
  allUsers: [],
  teacherAccounts: [],
  financeRecords: [],
  paymentConfig: DEFAULT_PAYMENT_CONFIG,
  loadingData: false,
  refreshData: async () => {},
  addQuestion: async () => {},
  updateQuestion: async () => {},
  deleteQuestion: async () => {},
  addClassPaper: async () => {},
  updateClassPaper: async () => {},
  deleteClassPaper: async () => {},
  uploadClassPaperFile: async () => ({ fileUrl: '', fileName: '' }),
  addStudyResource: async () => {},
  updateStudyResource: async () => {},
  deleteStudyResource: async () => {},
  uploadResourceFile: async () => ({ fileUrl: '', fileName: '' }),
  addBlogPost: async () => {},
  updateBlogPost: async () => {},
  deleteBlogPost: async () => {},
  toggleBookmark: async () => false,
  submitContactMessage: async () => {},
  updateContactMessageStatus: async () => {},
  deleteContactMessage: async () => {},
  recordDailyChallengeCompletion: async () => ({ currentStreak: 1, bestStreak: 1, earnedPoints: 0 }),
  submitQuizAttempt: async () => null,
  gradeAttempt: async () => ({}),
  sendParentNotification: async () => ({ deliveryStatus: 'logged_no_smtp', message: '' }),
  updateUserRole: async () => {},
  updateUserManagement: async () => {},
  deleteManagedUser: async () => {},
  createTeacherAccount: async () => {},
  updateTeacherAccount: async () => {},
  deleteTeacherAccount: async () => {},
  addFinanceRecord: async () => {},
  updateFinanceRecord: async () => {},
  deleteFinanceRecord: async () => {},
  uploadDepositSlipFile: async () => ({ slipUrl: '', slipFileName: '' }),
  submitStudentFeeCollection: async () => {},
  savePaymentConfig: async () => {},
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

export function getPakistanDateKey(offsetDays = 0): string {
  const now = new Date();
  const shifted = new Date(now.getTime() + offsetDays * 86400000);
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Karachi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(shifted);
    if (/^\d{4}-\d{2}-\d{2}$/.test(parts)) return parts;
  } catch {
    // Fallback if timezone API unavailable
  }
  return shifted.toISOString().slice(0, 10);
}

function computeBadges(entry: {
  totalPoints: number;
  quizzesCompleted: number;
  averagePercentage: number;
  bestStreak: number;
  lastChallengeDate?: string;
}): string[] {
  const badges: string[] = [];
  if (entry.quizzesCompleted >= 1 || entry.totalPoints > 0) badges.push('First Steps');
  if (entry.quizzesCompleted >= 5) badges.push('Quiz Explorer');
  if (entry.quizzesCompleted >= 15) badges.push('Exam Master');
  if (entry.averagePercentage >= 85 && entry.quizzesCompleted >= 1) badges.push('Top Scorer');
  if (entry.lastChallengeDate) badges.push('Daily Challenger');
  if (entry.bestStreak >= 3) badges.push('3-Day Streak');
  if (entry.bestStreak >= 7) badges.push('7-Day Streak');
  if (entry.totalPoints >= 500) badges.push('Honor Roll');
  return badges.slice(0, 12);
}

interface CompactMcqPayload {
  grades: string[];
  subjects: string[];
  difficulties: string[];
  rows: Array<[string, number, number, string, number, string, string[], number, string]>;
}

let cachedSindhQuestions: Question[] | null = null;
let sindhLoadPromise: Promise<Question[]> | null = null;

async function loadSindhBoardMcqs(): Promise<Question[]> {
  if (cachedSindhQuestions) return cachedSindhQuestions;
  if (sindhLoadPromise) return sindhLoadPromise;

  sindhLoadPromise = (async () => {
    try {
      const base = getAppBasePrefix();
      const res = await fetch(`${base}/data/sindh-board-mcqs.json?v=2`);
      if (!res.ok) return [];
      const payload = (await res.json()) as CompactMcqPayload;
      const { grades, subjects, difficulties, rows } = payload;
      const decoded: Question[] = rows.map(
        ([idShort, gIdx, sIdx, chapter, dIdx, qText, opts, cIdx, exp]) => ({
          id: `seed_stbb_${idShort}`,
          authorId: 'system_seed',
          authorName: 'Sindh Textbook Board Bank',
          board: 'Sindh Board',
          grade: grades[gIdx] || 'Grade 9',
          subject: subjects[sIdx] || 'Physics',
          ...(chapter ? { chapter } : {}),
          difficulty: (difficulties[dIdx] as Difficulty) || 'Easy',
          language: 'English' as QuestionLanguage,
          questionText: qText,
          options: opts.map((text, idx) => ({ text, isCorrect: idx === cIdx })),
          explanation: exp,
          marks: 1,
          isPublished: true,
        })
      );
      cachedSindhQuestions = decoded;
      return decoded;
    } catch {
      return [];
    }
  })();

  return sindhLoadPromise;
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, authReady, isAccountApproved, isAdmin, isTeacherOrAdmin } = useAuth();
  const [liveQuestions, setLiveQuestions] = useState<Question[]>([]);
  const [sindhBoardQuestions, setSindhBoardQuestions] = useState<Question[]>(
    () => cachedSindhQuestions || []
  );
  const [livePapers, setLivePapers] = useState<ClassPaper[]>([]);
  const [liveStudyResources, setLiveStudyResources] = useState<StudyResource[]>([]);
  const [liveBlogPosts, setLiveBlogPosts] = useState<BlogPost[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [notifications, setNotifications] = useState<ParentNotification[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [teacherAccounts, setTeacherAccounts] = useState<TeacherAccount[]>([]);
  const [financeRecords, setFinanceRecords] = useState<FinanceRecord[]>([]);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>(DEFAULT_PAYMENT_CONFIG);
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

      // 3. Load study resources
      try {
        const rQuery = isTeacherOrAdmin
          ? query(collection(db, 'study_resources'), limit(120))
          : query(collection(db, 'study_resources'), where('isPublished', '==', true), limit(120));
        const rSnap = await getDocs(rQuery);
        const rows = rSnap.docs.map((d) => ({ ...(d.data() as Omit<StudyResource, 'id'>), id: d.id }));
        rows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setLiveStudyResources(rows);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'study_resources');
      }

      // 4. Load blog posts
      try {
        const bQuery = isTeacherOrAdmin
          ? query(collection(db, 'blog_posts'), limit(100))
          : query(collection(db, 'blog_posts'), where('isPublished', '==', true), limit(100));
        const bSnap = await getDocs(bQuery);
        const rows = bSnap.docs.map((d) => ({ ...(d.data() as Omit<BlogPost, 'id'>), id: d.id }));
        rows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setLiveBlogPosts(rows);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'blog_posts');
      }

      // 5. Load public leaderboard (privacy-safe)
      try {
        const lQuery = query(
          collection(db, 'leaderboard'),
          where('totalPoints', '>=', 0),
          limit(100)
        );
        const lSnap = await getDocs(lQuery);
        const rows = lSnap.docs.map((d) => ({ ...(d.data() as Omit<LeaderboardEntry, 'id'>), id: d.id }));
        rows.sort((a, b) => b.totalPoints - a.totalPoints || b.averagePercentage - a.averagePercentage);
        setLeaderboard(rows);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'leaderboard');
      }

      // 6. Authenticated collections (only when verified & approved)
      if (user && user.emailVerified && profile && isAccountApproved) {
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

        try {
          const bmSnap = await getDocs(query(collection(db, 'users', user.uid, 'bookmarks'), limit(120)));
          const bmRows = bmSnap.docs.map((d) => ({ ...(d.data() as Omit<Bookmark, 'id'>), id: d.id }));
          bmRows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          setBookmarks(bmRows);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, `users/${user.uid}/bookmarks`);
        }

        try {
          const cfgSnap = await getDoc(doc(db, 'app_settings', 'payment_config'));
          if (cfgSnap.exists()) {
            setPaymentConfig({
              ...DEFAULT_PAYMENT_CONFIG,
              ...(cfgSnap.data() as PaymentConfig),
            });
          } else {
            setPaymentConfig(DEFAULT_PAYMENT_CONFIG);
          }
        } catch {
          setPaymentConfig(DEFAULT_PAYMENT_CONFIG);
        }

        if (isAdmin) {
          try {
            const uSnap = await getDocs(query(collection(db, 'users'), limit(300)));
            const uRows = uSnap.docs.map((d) => d.data() as UserProfile);
            setAllUsers(uRows);
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, 'users');
          }

          try {
            const tSnap = await getDocs(query(collection(db, 'teacher_accounts'), limit(150)));
            const tRows = tSnap.docs.map((d) => ({ ...(d.data() as Omit<TeacherAccount, 'id'>), id: d.id }));
            setTeacherAccounts(tRows);
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, 'teacher_accounts');
          }

          try {
            const cSnap = await getDocs(query(collection(db, 'contact_messages'), limit(150)));
            const cRows = cSnap.docs.map((d) => ({ ...(d.data() as Omit<ContactMessage, 'id'>), id: d.id }));
            cRows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
            setContactMessages(cRows);
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, 'contact_messages');
          }

          try {
            const fSnap = await getDocs(query(collection(db, 'finance_records'), limit(300)));
            const fRows = fSnap.docs.map((d) => ({ ...(d.data() as Omit<FinanceRecord, 'id'>), id: d.id }));
            fRows.sort((a, b) => {
              const dateCmp = (b.recordDate || '').localeCompare(a.recordDate || '');
              return dateCmp !== 0 ? dateCmp : toMillis(b.createdAt) - toMillis(a.createdAt);
            });
            setFinanceRecords(fRows);
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, 'finance_records');
          }
        } else {
          setAllUsers([]);
          setTeacherAccounts([]);
          setContactMessages([]);
          try {
            const myFeeSnap = await getDocs(
              query(collection(db, 'finance_records'), where('personId', '==', user.uid), limit(50))
            );
            const myFeeRows = myFeeSnap.docs.map((d) => ({ ...(d.data() as Omit<FinanceRecord, 'id'>), id: d.id }));
            myFeeRows.sort((a, b) => {
              const dateCmp = (b.recordDate || '').localeCompare(a.recordDate || '');
              return dateCmp !== 0 ? dateCmp : toMillis(b.createdAt) - toMillis(a.createdAt);
            });
            setFinanceRecords(myFeeRows);
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, 'finance_records');
          }
        }
      } else {
        setAttempts([]);
        setNotifications([]);
        setBookmarks([]);
        setAllUsers([]);
        setTeacherAccounts([]);
        setContactMessages([]);
        setFinanceRecords([]);
        setPaymentConfig(DEFAULT_PAYMENT_CONFIG);
      }
    } finally {
      setLoadingData(false);
    }
  }, [user, profile, isAccountApproved, isAdmin, isTeacherOrAdmin]);

  useEffect(() => {
    if (cachedSindhQuestions) return;
    let active = true;
    loadSindhBoardMcqs().then((loaded) => {
      if (active && loaded.length > 0) {
        setSindhBoardQuestions(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authReady) return;
    refreshData();
  }, [authReady, refreshData]);

  const questions = useMemo(
    () => [...liveQuestions, ...SEED_QUESTIONS, ...sindhBoardQuestions],
    [liveQuestions, sindhBoardQuestions]
  );
  const papers = useMemo(() => [...livePapers, ...SEED_PAPERS], [livePapers]);
  const studyResources = useMemo(
    () => [...liveStudyResources, ...SEED_STUDY_RESOURCES],
    [liveStudyResources]
  );
  const blogPosts = useMemo(() => [...liveBlogPosts, ...SEED_BLOG_POSTS], [liveBlogPosts]);

  const syncLeaderboardEntry = async (params: {
    earnedPoints: number;
    quizPercentage?: number;
    isDailyChallenge?: boolean;
  }): Promise<{ currentStreak: number; bestStreak: number }> => {
    if (!user || !profile) return { currentStreak: 0, bestStreak: 0 };

    const refDoc = doc(db, 'leaderboard', user.uid);
    const todayKey = getPakistanDateKey(0);
    const yesterdayKey = getPakistanDateKey(-1);

    try {
      const snap = await getDoc(refDoc);
      const existing = snap.exists() ? (snap.data() as LeaderboardEntry) : null;

      const prevPoints = existing?.totalPoints || 0;
      const prevQuizzes = existing?.quizzesCompleted || 0;
      const prevAvg = existing?.averagePercentage || 0;

      const newQuizzes =
        params.quizPercentage !== undefined ? prevQuizzes + 1 : prevQuizzes;
      const newAvg =
        params.quizPercentage !== undefined
          ? Math.round((prevAvg * prevQuizzes + params.quizPercentage) / Math.max(1, newQuizzes))
          : prevAvg;

      let currentStreak = existing?.currentStreak || 0;
      let bestStreak = existing?.bestStreak || 0;
      let lastChallengeDate = existing?.lastChallengeDate;

      if (params.isDailyChallenge) {
        if (lastChallengeDate === todayKey) {
          // Already recorded today
        } else if (lastChallengeDate === yesterdayKey) {
          currentStreak += 1;
        } else {
          currentStreak = 1;
        }
        bestStreak = Math.max(bestStreak, currentStreak);
        lastChallengeDate = todayKey;
      }

      const totalPoints = Math.min(1000000, prevPoints + Math.max(0, Math.round(params.earnedPoints)));
      const badges = computeBadges({
        totalPoints,
        quizzesCompleted: newQuizzes,
        averagePercentage: newAvg,
        bestStreak,
        lastChallengeDate,
      });

      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName: (profile.displayName || 'Student').slice(0, 120),
        board: (profile.board || 'Federal Board').slice(0, 80),
        grade: (profile.grade || 'Grade 10').slice(0, 40),
        totalPoints,
        quizzesCompleted: newQuizzes,
        averagePercentage: Math.min(100, Math.max(0, newAvg)),
        currentStreak,
        bestStreak,
        badges,
        updatedAt: serverTimestamp(),
      };
      if (lastChallengeDate) {
        payload.lastChallengeDate = lastChallengeDate;
      }

      if (existing) {
        await updateDoc(refDoc, payload);
      } else {
        await setDoc(refDoc, payload);
      }

      return { currentStreak, bestStreak };
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `leaderboard/${user.uid}`);
    }
  };

  const addQuestion = async (input: CreateQuestionInput) => {
    if (!user || !profile) throw new Error('Sign in required.');
    const payload: Record<string, unknown> = {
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
    if (input.chapter?.trim()) {
      payload.chapter = input.chapter.trim().slice(0, 100);
    }
    if (input.urduQuestionText?.trim()) {
      payload.urduQuestionText = input.urduQuestionText.trim().slice(0, 1500);
    }
    if (input.urduExplanation?.trim()) {
      payload.urduExplanation = input.urduExplanation.trim().slice(0, 2000);
    }
    try {
      await addDoc(collection(db, 'questions'), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'questions');
    }
  };

  const updateQuestion = async (id: string, input: CreateQuestionInput) => {
    if (!user || !profile) throw new Error('Sign in required.');
    if (id.startsWith('seed_')) {
      throw new Error('Sample questions are read-only. Clone as a new question to save edits.');
    }
    const payload: Record<string, unknown> = {
      authorName: profile.displayName.slice(0, 120),
      board: input.board.trim().slice(0, 80),
      grade: input.grade.trim().slice(0, 40),
      subject: input.subject.trim().slice(0, 80),
      chapter: input.chapter?.trim() ? input.chapter.trim().slice(0, 100) : deleteField(),
      difficulty: input.difficulty,
      language: input.language || 'English',
      questionText: input.questionText.trim().slice(0, 1500),
      urduQuestionText: input.urduQuestionText?.trim()
        ? input.urduQuestionText.trim().slice(0, 1500)
        : deleteField(),
      options: input.options.slice(0, 5).map((o) => ({
        text: o.text.trim().slice(0, 400),
        isCorrect: Boolean(o.isCorrect),
      })),
      explanation: input.explanation.trim().slice(0, 2000),
      urduExplanation: input.urduExplanation?.trim()
        ? input.urduExplanation.trim().slice(0, 2000)
        : deleteField(),
      marks: Math.max(1, Math.min(20, Number(input.marks) || 1)),
      isPublished: Boolean(input.isPublished),
      updatedAt: serverTimestamp(),
    };
    try {
      await updateDoc(doc(db, 'questions', id), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `questions/${id}`);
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

  const uploadClassPaperFile = async (file: File): Promise<{ fileUrl: string; fileName: string }> => {
    if (!user) throw new Error('Sign in required to upload question papers.');
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('Question paper file must be 10 MB or smaller.');
    }
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 140) || 'question_paper';
    const storagePath = `class_papers/${user.uid}/${Date.now()}_${cleanName}`;
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, file);
    const fileUrl = await getDownloadURL(fileRef);
    return { fileUrl, fileName: cleanName };
  };

  const addClassPaper = async (input: CreatePaperInput) => {
    if (!user) throw new Error('Sign in required.');
    const safeFileUrl =
      input.fileUrl?.trim() && /^https:\/\//i.test(input.fileUrl.trim())
        ? input.fileUrl.trim().slice(0, 1000)
        : '';
    const payload: Record<string, unknown> = {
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
    if (input.paperCategory) {
      payload.paperCategory = input.paperCategory;
    }
    if (safeFileUrl) {
      payload.fileUrl = safeFileUrl;
    }
    if (input.fileName?.trim()) {
      payload.fileName = input.fileName.trim().slice(0, 200);
    }
    try {
      await addDoc(collection(db, 'class_papers'), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'class_papers');
    }
  };

  const updateClassPaper = async (id: string, input: CreatePaperInput) => {
    if (!user) throw new Error('Sign in required.');
    if (id.startsWith('paper_')) {
      throw new Error('Sample papers are read-only. Clone as a new paper to save edits.');
    }
    const safeFileUrl =
      input.fileUrl?.trim() && /^https:\/\//i.test(input.fileUrl.trim())
        ? input.fileUrl.trim().slice(0, 1000)
        : '';
    const payload: Record<string, unknown> = {
      title: input.title.trim().slice(0, 200),
      paperCategory: input.paperCategory ? input.paperCategory : deleteField(),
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
      fileUrl: safeFileUrl ? safeFileUrl : deleteField(),
      fileName: input.fileName?.trim() ? input.fileName.trim().slice(0, 200) : deleteField(),
      isPublished: Boolean(input.isPublished),
      updatedAt: serverTimestamp(),
    };
    try {
      await updateDoc(doc(db, 'class_papers', id), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `class_papers/${id}`);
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

  const uploadResourceFile = async (file: File): Promise<{ fileUrl: string; fileName: string }> => {
    if (!user) throw new Error('Sign in required to upload files.');
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('File must be 10 MB or smaller.');
    }
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 140);
    const storagePath = `study_resources/${user.uid}/${Date.now()}_${cleanName}`;
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, file);
    const fileUrl = await getDownloadURL(fileRef);
    return { fileUrl, fileName: cleanName };
  };

  const addStudyResource = async (input: CreateStudyResourceInput) => {
    if (!user || !profile) throw new Error('Sign in required.');
    const payload: Record<string, unknown> = {
      title: input.title.trim().slice(0, 200),
      board: input.board.trim().slice(0, 80),
      grade: input.grade.trim().slice(0, 40),
      subject: input.subject.trim().slice(0, 80),
      resourceType: input.resourceType,
      language: input.language,
      content: input.content.trim().slice(0, 5000),
      authorId: user.uid,
      authorName: profile.displayName.slice(0, 120),
      isPublished: Boolean(input.isPublished),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.chapter?.trim()) {
      payload.chapter = input.chapter.trim().slice(0, 100);
    }
    if (input.fileUrl?.trim()) {
      payload.fileUrl = input.fileUrl.trim().slice(0, 1000);
    }
    if (input.fileName?.trim()) {
      payload.fileName = input.fileName.trim().slice(0, 200);
    }
    try {
      await addDoc(collection(db, 'study_resources'), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'study_resources');
    }
  };

  const updateStudyResource = async (id: string, input: CreateStudyResourceInput) => {
    if (!user || !profile) throw new Error('Sign in required.');
    if (id.startsWith('res_')) {
      throw new Error('Sample resources are read-only. Clone as a new resource to save edits.');
    }
    const payload: Record<string, unknown> = {
      title: input.title.trim().slice(0, 200),
      board: input.board.trim().slice(0, 80),
      grade: input.grade.trim().slice(0, 40),
      subject: input.subject.trim().slice(0, 80),
      chapter: input.chapter?.trim() ? input.chapter.trim().slice(0, 100) : deleteField(),
      resourceType: input.resourceType,
      language: input.language,
      content: input.content.trim().slice(0, 5000),
      fileUrl: input.fileUrl?.trim() ? input.fileUrl.trim().slice(0, 1000) : deleteField(),
      fileName: input.fileName?.trim() ? input.fileName.trim().slice(0, 200) : deleteField(),
      authorName: profile.displayName.slice(0, 120),
      isPublished: Boolean(input.isPublished),
      updatedAt: serverTimestamp(),
    };
    try {
      await updateDoc(doc(db, 'study_resources', id), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `study_resources/${id}`);
    }
  };

  const deleteStudyResource = async (id: string) => {
    if (id.startsWith('res_')) return;
    try {
      await deleteDoc(doc(db, 'study_resources', id));
      setLiveStudyResources((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `study_resources/${id}`);
    }
  };

  const addBlogPost = async (input: CreateBlogPostInput) => {
    if (!user || !profile) throw new Error('Sign in required.');
    const payload = {
      title: input.title.trim().slice(0, 200),
      category: input.category,
      language: input.language,
      summary: input.summary.trim().slice(0, 500),
      content: input.content.trim().slice(0, 6000),
      authorId: user.uid,
      authorName: profile.displayName.slice(0, 120),
      isPublished: Boolean(input.isPublished),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await addDoc(collection(db, 'blog_posts'), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'blog_posts');
    }
  };

  const updateBlogPost = async (id: string, input: CreateBlogPostInput) => {
    if (!user || !profile) throw new Error('Sign in required.');
    if (id.startsWith('blog_')) {
      throw new Error('Sample articles are read-only. Clone as a new article to save edits.');
    }
    const payload = {
      title: input.title.trim().slice(0, 200),
      category: input.category,
      language: input.language,
      summary: input.summary.trim().slice(0, 500),
      content: input.content.trim().slice(0, 6000),
      authorName: profile.displayName.slice(0, 120),
      isPublished: Boolean(input.isPublished),
      updatedAt: serverTimestamp(),
    };
    try {
      await updateDoc(doc(db, 'blog_posts', id), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `blog_posts/${id}`);
    }
  };

  const deleteBlogPost = async (id: string) => {
    if (id.startsWith('blog_')) return;
    try {
      await deleteDoc(doc(db, 'blog_posts', id));
      setLiveBlogPosts((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `blog_posts/${id}`);
    }
  };

  const toggleBookmark = async (question: Question): Promise<boolean> => {
    if (!user || !profile) {
      throw new Error('Please sign in to save MCQ bookmarks.');
    }
    const safeId = question.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    const exists = bookmarks.some((b) => b.questionId === safeId || b.id === safeId);
    const bmRef = doc(db, 'users', user.uid, 'bookmarks', safeId);

    if (exists) {
      try {
        await deleteDoc(bmRef);
        setBookmarks((prev) => prev.filter((b) => b.id !== safeId && b.questionId !== safeId));
        return false;
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/bookmarks/${safeId}`);
      }
    } else {
      const payload = {
        questionId: safeId,
        subject: question.subject.slice(0, 80),
        board: question.board.slice(0, 80),
        grade: question.grade.slice(0, 40),
        questionText: question.questionText.slice(0, 500),
        createdAt: serverTimestamp(),
      };
      try {
        await setDoc(bmRef, payload);
        setBookmarks((prev) => [{ ...payload, id: safeId, createdAt: Date.now() }, ...prev]);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/bookmarks/${safeId}`);
      }
    }
  };

  const submitContactMessage = async (input: {
    name: string;
    email: string;
    topic: string;
    message: string;
  }) => {
    const payload = {
      name: input.name.trim().slice(0, 120),
      email: input.email.trim().slice(0, 254),
      topic: input.topic.trim().slice(0, 100),
      message: input.message.trim().slice(0, 2000),
      status: 'new' as const,
      createdAt: serverTimestamp(),
    };
    try {
      await addDoc(collection(db, 'contact_messages'), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'contact_messages');
    }
  };

  const updateContactMessageStatus = async (id: string, status: 'new' | 'reviewed') => {
    try {
      await updateDoc(doc(db, 'contact_messages', id), { status });
      setContactMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contact_messages/${id}`);
    }
  };

  const deleteContactMessage = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contact_messages', id));
      setContactMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `contact_messages/${id}`);
    }
  };

  const recordDailyChallengeCompletion = async (params: {
    correctCount: number;
    totalQuestions: number;
  }) => {
    const earnedPoints = 15 + params.correctCount * 10;
    if (!user || !profile) {
      return { currentStreak: 1, bestStreak: 1, earnedPoints };
    }
    const pct = Math.round((params.correctCount / Math.max(1, params.totalQuestions)) * 100);
    const res = await syncLeaderboardEntry({
      earnedPoints,
      quizPercentage: pct,
      isDailyChallenge: true,
    });
    await refreshData();
    return { ...res, earnedPoints };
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
      const refDoc = await addDoc(collection(db, 'quiz_attempts'), payload);
      const saved: QuizAttempt = { ...payload, id: refDoc.id };

      // Award points & update leaderboard
      await syncLeaderboardEntry({
        earnedPoints: correctCount * 10 + (percentage >= 80 ? 15 : 5),
        quizPercentage: percentage,
        isDailyChallenge: false,
      });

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

  const updateUserManagement = async (input: {
    uid: string;
    role: UserRole;
    status: AccountStatus;
    allowedStandards?: string[];
    allowedBoards?: string[];
    allowedSections?: TeacherSection[];
  }) => {
    if (!user || !isAdmin) throw new Error('Administrator privileges required.');
    const path = `users/${input.uid}`;
    const targetUser = allUsers.find((u) => u.uid === input.uid);

    const nextStandards =
      input.role === 'teacher'
        ? (input.allowedStandards?.length ? input.allowedStandards : ['Grade 9', 'Grade 10']).slice(0, 20)
        : (input.allowedStandards || []).slice(0, 20);
    const nextBoards =
      input.role === 'teacher'
        ? (input.allowedBoards?.length ? input.allowedBoards : ['All Boards']).slice(0, 10)
        : (input.allowedBoards || []).slice(0, 10);
    const nextSections =
      input.role === 'teacher'
        ? (input.allowedSections?.length ? input.allowedSections : ALL_TEACHER_SECTIONS).slice(0, 5)
        : (input.allowedSections || []).slice(0, 5);

    const updates: Record<string, unknown> = {
      role: input.role,
      status: input.status,
      allowedStandards: nextStandards,
      allowedBoards: nextBoards,
      allowedSections: nextSections,
      updatedAt: serverTimestamp(),
    };

    try {
      await updateDoc(doc(db, 'users', input.uid), updates);

      // Keep teacher_accounts synchronized when promoting/updating/holding a teacher
      if (targetUser?.email) {
        const normalizedEmail = targetUser.email.trim().toLowerCase().slice(0, 254);
        const tRef = doc(db, 'teacher_accounts', normalizedEmail);
        const existingTeacher = teacherAccounts.find((t) => t.email.toLowerCase() === normalizedEmail);
        if (input.role === 'teacher') {
          if (existingTeacher) {
            await updateDoc(tRef, {
              displayName: targetUser.displayName.slice(0, 120),
              allowedStandards: nextStandards,
              allowedBoards: nextBoards,
              allowedSections: nextSections,
              active: input.status === 'approved',
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(tRef, {
              email: normalizedEmail,
              displayName: targetUser.displayName.slice(0, 120) || 'Teacher',
              allowedStandards: nextStandards,
              allowedBoards: nextBoards,
              allowedSections: nextSections,
              active: input.status === 'approved',
              createdBy: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } else if (existingTeacher) {
          await updateDoc(tRef, {
            active: false,
            updatedAt: serverTimestamp(),
          });
        }
      }

      setAllUsers((prev) =>
        prev.map((u) =>
          u.uid === input.uid
            ? {
                ...u,
                role: input.role,
                status: input.status,
                allowedStandards: nextStandards,
                allowedBoards: nextBoards,
                allowedSections: nextSections,
              }
            : u
        )
      );
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteManagedUser = async (targetUser: UserProfile) => {
    if (!user || !isAdmin) throw new Error('Administrator privileges required.');
    if (targetUser.uid === user.uid) {
      throw new Error('You cannot delete your own active administrator account here.');
    }

    try {
      const bmSnap = await getDocs(collection(db, 'users', targetUser.uid, 'bookmarks'));
      await Promise.all(bmSnap.docs.map((d) => deleteDoc(d.ref)));
    } catch {
      // Ignore if bookmarks subcollection does not exist
    }

    try {
      const attSnap = await getDocs(
        query(collection(db, 'quiz_attempts'), where('studentId', '==', targetUser.uid), limit(100))
      );
      await Promise.all(attSnap.docs.map((d) => deleteDoc(d.ref)));
    } catch {
      // Ignore if attempts do not exist
    }

    try {
      await deleteDoc(doc(db, 'leaderboard', targetUser.uid));
    } catch {
      // Ignore if leaderboard doc does not exist
    }

    if (targetUser.email) {
      try {
        await deleteDoc(doc(db, 'teacher_accounts', targetUser.email.trim().toLowerCase()));
      } catch {
        // Ignore if teacher invite does not exist
      }
    }

    try {
      await deleteDoc(doc(db, 'users', targetUser.uid));
      setAllUsers((prev) => prev.filter((u) => u.uid !== targetUser.uid));
      setTeacherAccounts((prev) =>
        prev.filter((t) => t.email.toLowerCase() !== (targetUser.email || '').trim().toLowerCase())
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${targetUser.uid}`);
    }
  };

  const createTeacherAccount = async (input: {
    email: string;
    displayName: string;
    allowedStandards: string[];
    allowedBoards: string[];
    allowedSections?: TeacherSection[];
  }) => {
    if (!user) throw new Error('Admin sign in required.');
    const normalizedEmail = input.email.trim().toLowerCase().slice(0, 254);
    if (!/^[a-zA-Z0-9_.+\-@]+$/.test(normalizedEmail) || !normalizedEmail.includes('@')) {
      throw new Error('Please enter a valid teacher email address.');
    }
    if (input.allowedStandards.length === 0) {
      throw new Error('Assign at least one Standard / Grade for this teacher.');
    }

    const sections = (
      input.allowedSections?.length ? input.allowedSections : ALL_TEACHER_SECTIONS
    ).slice(0, 5);

    const payload = {
      email: normalizedEmail,
      displayName: input.displayName.trim().slice(0, 120) || 'Teacher',
      allowedStandards: input.allowedStandards.slice(0, 20),
      allowedBoards: (input.allowedBoards.length ? input.allowedBoards : ['All Boards']).slice(0, 10),
      allowedSections: sections,
      active: true,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'teacher_accounts', normalizedEmail), payload);
      const matchingUser = allUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (matchingUser && matchingUser.role !== 'admin') {
        await updateDoc(doc(db, 'users', matchingUser.uid), {
          role: 'teacher',
          status: 'approved',
          allowedStandards: payload.allowedStandards,
          allowedBoards: payload.allowedBoards,
          allowedSections: payload.allowedSections,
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
    allowedSections?: TeacherSection[];
    active: boolean;
  }) => {
    const normalizedEmail = input.email.trim().toLowerCase();
    const path = `teacher_accounts/${normalizedEmail}`;
    const sections = (
      input.allowedSections?.length ? input.allowedSections : ALL_TEACHER_SECTIONS
    ).slice(0, 5);
    try {
      await updateDoc(doc(db, 'teacher_accounts', normalizedEmail), {
        displayName: input.displayName.trim().slice(0, 120),
        allowedStandards: input.allowedStandards.slice(0, 20),
        allowedBoards: input.allowedBoards.slice(0, 10),
        allowedSections: sections,
        active: Boolean(input.active),
        updatedAt: serverTimestamp(),
      });
      const matchingUser = allUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (matchingUser && matchingUser.role !== 'admin') {
        await updateDoc(doc(db, 'users', matchingUser.uid), {
          role: input.active ? 'teacher' : 'student',
          status: input.active ? 'approved' : (matchingUser.status || 'approved'),
          allowedStandards: input.allowedStandards.slice(0, 20),
          allowedBoards: input.allowedBoards.slice(0, 10),
          allowedSections: sections,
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

  const addFinanceRecord = async (input: CreateFinanceRecordInput) => {
    if (!user || !isAdmin) throw new Error('Administrator privileges required.');
    const safeSlipUrl =
      input.slipUrl?.trim() && /^https:\/\//i.test(input.slipUrl.trim())
        ? input.slipUrl.trim().slice(0, 1000)
        : '';
    const payload: Record<string, unknown> = {
      recordType: input.recordType,
      title: input.title.trim().slice(0, 160),
      amount: Math.max(0, Math.min(100000000, Number(input.amount) || 0)),
      paymentMethod: input.paymentMethod,
      sessionYear: (input.sessionYear || '2026-2027').trim().slice(0, 30),
      recordDate: (input.recordDate || getPakistanDateKey(0)).trim().slice(0, 20),
      status: input.status,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.personId?.trim()) payload.personId = input.personId.trim().slice(0, 128);
    if (input.personName?.trim()) payload.personName = input.personName.trim().slice(0, 120);
    if (input.grade?.trim()) payload.grade = input.grade.trim().slice(0, 40);
    if (input.category?.trim()) payload.category = input.category.trim().slice(0, 80);
    if (input.referenceNo?.trim()) payload.referenceNo = input.referenceNo.trim().slice(0, 100);
    if (input.notes?.trim()) payload.notes = input.notes.trim().slice(0, 500);
    if (input.paymentTiming) payload.paymentTiming = input.paymentTiming;
    if (safeSlipUrl) payload.slipUrl = safeSlipUrl;
    if (input.slipFileName?.trim()) payload.slipFileName = input.slipFileName.trim().slice(0, 200);

    try {
      await addDoc(collection(db, 'finance_records'), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'finance_records');
    }
  };

  const updateFinanceRecord = async (id: string, input: CreateFinanceRecordInput) => {
    if (!user || !isAdmin) throw new Error('Administrator privileges required.');
    const safeSlipUrl =
      input.slipUrl?.trim() && /^https:\/\//i.test(input.slipUrl.trim())
        ? input.slipUrl.trim().slice(0, 1000)
        : '';
    const payload: Record<string, unknown> = {
      recordType: input.recordType,
      title: input.title.trim().slice(0, 160),
      amount: Math.max(0, Math.min(100000000, Number(input.amount) || 0)),
      paymentMethod: input.paymentMethod,
      sessionYear: (input.sessionYear || '2026-2027').trim().slice(0, 30),
      recordDate: (input.recordDate || getPakistanDateKey(0)).trim().slice(0, 20),
      status: input.status,
      personId: input.personId?.trim() ? input.personId.trim().slice(0, 128) : deleteField(),
      personName: input.personName?.trim() ? input.personName.trim().slice(0, 120) : deleteField(),
      grade: input.grade?.trim() ? input.grade.trim().slice(0, 40) : deleteField(),
      category: input.category?.trim() ? input.category.trim().slice(0, 80) : deleteField(),
      referenceNo: input.referenceNo?.trim() ? input.referenceNo.trim().slice(0, 100) : deleteField(),
      notes: input.notes?.trim() ? input.notes.trim().slice(0, 500) : deleteField(),
      paymentTiming: input.paymentTiming ? input.paymentTiming : deleteField(),
      slipUrl: safeSlipUrl ? safeSlipUrl : deleteField(),
      slipFileName: input.slipFileName?.trim() ? input.slipFileName.trim().slice(0, 200) : deleteField(),
      updatedAt: serverTimestamp(),
    };
    try {
      await updateDoc(doc(db, 'finance_records', id), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `finance_records/${id}`);
    }
  };

  const deleteFinanceRecord = async (id: string) => {
    if (!user || !isAdmin) throw new Error('Administrator privileges required.');
    try {
      await deleteDoc(doc(db, 'finance_records', id));
      setFinanceRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `finance_records/${id}`);
    }
  };

  const uploadDepositSlipFile = async (
    file: File
  ): Promise<{ slipUrl: string; slipFileName: string }> => {
    if (!user) throw new Error('Sign in required to upload a deposit slip.');
    const allowedMime = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (file.type && !allowedMime.includes(file.type)) {
      throw new Error('Deposit slip must be an image (JPG, PNG, WebP) or PDF.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Deposit slip file must be 5 MB or smaller.');
    }
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 140) || 'deposit_slip';
    const storagePath = `deposit_slips/${user.uid}/${Date.now()}_${cleanName}`;
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, file);
    const slipUrl = await getDownloadURL(fileRef);
    return { slipUrl, slipFileName: cleanName };
  };

  const submitStudentFeeCollection = async (input: SubmitStudentFeeInput) => {
    if (!user) throw new Error('Sign in required to submit fee details.');
    const cleanSession = (input.sessionYear || '2026-2027').trim().slice(0, 30);
    const sessionSlug = cleanSession.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30) || 'session';
    const recordId = `fee_${user.uid}_${sessionSlug}`.slice(0, 128);
    const safeSlipUrl =
      input.slipUrl?.trim() && /^https:\/\//i.test(input.slipUrl.trim())
        ? input.slipUrl.trim().slice(0, 1000)
        : '';
    const boundedAmount = Math.max(0, Math.min(500000, Number(input.amount) || 0));

    const recordRef = doc(db, 'finance_records', recordId);
    try {
      const existingSnap = await getDoc(recordRef);
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as FinanceRecord;
        if (existingData.status === 'paid') {
          await refreshData();
          return;
        }
        const updatePayload: Record<string, unknown> = {
          amount: boundedAmount,
          paymentMethod: input.paymentMethod,
          paymentTiming: input.paymentTiming,
          referenceNo: input.referenceNo?.trim() ? input.referenceNo.trim().slice(0, 100) : deleteField(),
          slipUrl: safeSlipUrl ? safeSlipUrl : deleteField(),
          slipFileName: input.slipFileName?.trim()
            ? input.slipFileName.trim().slice(0, 200)
            : deleteField(),
          notes: input.notes?.trim() ? input.notes.trim().slice(0, 500) : deleteField(),
          updatedAt: serverTimestamp(),
        };
        await updateDoc(recordRef, updatePayload);
      } else {
        const createPayload: Record<string, unknown> = {
          recordType: 'fee_collection',
          title: `Enrollment Fee — ${input.studentName.trim().slice(0, 100)} (${cleanSession})`.slice(0, 160),
          amount: boundedAmount,
          paymentMethod: input.paymentMethod,
          paymentTiming: input.paymentTiming,
          sessionYear: cleanSession,
          recordDate: getPakistanDateKey(0),
          status: 'pending',
          personId: user.uid,
          personName: input.studentName.trim().slice(0, 120),
          grade: input.grade.trim().slice(0, 40),
          category: 'Session Fee',
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (input.referenceNo?.trim()) {
          createPayload.referenceNo = input.referenceNo.trim().slice(0, 100);
        }
        if (safeSlipUrl) {
          createPayload.slipUrl = safeSlipUrl;
        }
        if (input.slipFileName?.trim()) {
          createPayload.slipFileName = input.slipFileName.trim().slice(0, 200);
        }
        if (input.notes?.trim()) {
          createPayload.notes = input.notes.trim().slice(0, 500);
        }
        await setDoc(recordRef, createPayload);
      }
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `finance_records/${recordId}`);
    }
  };

  const savePaymentConfig = async (input: PaymentConfig) => {
    if (!user || !isAdmin) throw new Error('Administrator privileges required.');
    const payload: Record<string, unknown> = {
      defaultSessionFee: Math.max(0, Math.min(500000, Number(input.defaultSessionFee) || 0)),
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    };
    if (input.jazzCashNumber?.trim()) payload.jazzCashNumber = input.jazzCashNumber.trim().slice(0, 40);
    if (input.jazzCashTitle?.trim()) payload.jazzCashTitle = input.jazzCashTitle.trim().slice(0, 120);
    if (input.easypaisaNumber?.trim()) payload.easypaisaNumber = input.easypaisaNumber.trim().slice(0, 40);
    if (input.easypaisaTitle?.trim()) payload.easypaisaTitle = input.easypaisaTitle.trim().slice(0, 120);
    if (input.bankName?.trim()) payload.bankName = input.bankName.trim().slice(0, 120);
    if (input.bankAccountTitle?.trim()) payload.bankAccountTitle = input.bankAccountTitle.trim().slice(0, 120);
    if (input.bankIban?.trim()) payload.bankIban = input.bankIban.trim().slice(0, 80);

    try {
      await setDoc(doc(db, 'app_settings', 'payment_config'), payload);
      await refreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'app_settings/payment_config');
    }
  };

  return (
    <DataContext.Provider
      value={{
        questions,
        papers,
        studyResources,
        blogPosts,
        leaderboard,
        bookmarks,
        contactMessages,
        attempts,
        notifications,
        allUsers,
        teacherAccounts,
        financeRecords,
        paymentConfig,
        loadingData,
        refreshData,
        addQuestion,
        updateQuestion,
        deleteQuestion,
        addClassPaper,
        updateClassPaper,
        deleteClassPaper,
        uploadClassPaperFile,
        addStudyResource,
        updateStudyResource,
        deleteStudyResource,
        uploadResourceFile,
        addBlogPost,
        updateBlogPost,
        deleteBlogPost,
        toggleBookmark,
        submitContactMessage,
        updateContactMessageStatus,
        deleteContactMessage,
        recordDailyChallengeCompletion,
        submitQuizAttempt,
        gradeAttempt,
        sendParentNotification,
        updateUserRole,
        updateUserManagement,
        deleteManagedUser,
        createTeacherAccount,
        updateTeacherAccount,
        deleteTeacherAccount,
        addFinanceRecord,
        updateFinanceRecord,
        deleteFinanceRecord,
        uploadDepositSlipFile,
        submitStudentFeeCollection,
        savePaymentConfig,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useData() {
  return useContext(DataContext);
}
