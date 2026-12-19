export type UserRole = 'student' | 'teacher' | 'parent' | 'admin';

export type AccountStatus = 'pending' | 'approved' | 'hold';

export type TeacherSection = 'questions' | 'papers' | 'resources' | 'blog' | 'grading';

export const TEACHER_SECTION_OPTIONS: Array<{
  id: TeacherSection;
  label: string;
  urduLabel: string;
  description: string;
  urduDescription: string;
}> = [
  {
    id: 'questions',
    label: 'Questions (MCQs, Quiz & Prep)',
    urduLabel: 'سوالات (MCQs، کوئز اور امتحانی تیاری)',
    description: 'Create and update MCQs, Online Quiz pools, and CSS/NCCIA exam questions',
    urduDescription: 'MCQs، آن لائن کوئز اور CSS/NCCIA امتحانی سوالات شامل اور اپڈیٹ کریں',
  },
  {
    id: 'papers',
    label: 'Past Papers & Class Papers',
    urduLabel: 'پرانے پرچے اور کلاس پیپرز',
    description: 'Publish and update past papers, model papers, guess papers, and syllabus guides',
    urduDescription: 'پرانے پرچے، ماڈل پیپرز، گیس پیپرز اور نصاب گائیڈز شائع اور اپڈیٹ کریں',
  },
  {
    id: 'resources',
    label: 'Study Resources & PDFs',
    urduLabel: 'اسٹڈی نوٹس اور PDFs',
    description: 'Upload and update study notes, formula sheets, and PDF attachments',
    urduDescription: 'اسٹڈی نوٹس، فارمولا شیٹس اور PDF فائلیں اپ لوڈ اور اپڈیٹ کریں',
  },
  {
    id: 'blog',
    label: "Blog & What's New",
    urduLabel: 'بلاگ اور نئی اپڈیٹس',
    description: 'Publish and update educational articles, guides, and exam alerts',
    urduDescription: 'تعلیمی مضامین، گائیڈز اور امتحانی اعلانات شائع اور اپڈیٹ کریں',
  },
  {
    id: 'grading',
    label: 'Mark Answers & Grading',
    urduLabel: 'جوابات چیک کرنا اور گریڈنگ',
    description: 'Grade student quiz attempts and send parent remarks',
    urduDescription: 'طلباء کے کوئز چیک کریں اور والدین کو ریمارکس بھیجیں',
  },
];

export const ALL_TEACHER_SECTIONS: TeacherSection[] = [
  'questions',
  'papers',
  'resources',
  'blog',
  'grading',
];

export type UiLanguage = 'en' | 'ur';

export type BoardName =
  | 'Sindh Board'
  | 'Federal Board'
  | 'Punjab Board'
  | 'O & A Level'
  | 'Aga Khan University'
  | 'Competitive Exams';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type QuestionLanguage = 'English' | 'Urdu' | 'Bilingual';

export type PaperType = 'Past Paper' | 'Model Paper' | 'Guess Paper' | 'Syllabus Guide';

export type PaperCategory =
  | 'Standard / Board Papers'
  | 'Yearly Past Papers - Free'
  | 'Yearly Compiled Past Papers';

export type ResourceType = 'Notes' | 'Study Guide' | 'Formula Sheet' | 'Past Paper';

export type BlogCategory = 'Study Guide' | 'Exam Alert' | 'Syllabus Update' | 'Success Tips';

export type PageRoute =
  | 'home'
  | 'classes'
  | 'boards'
  | 'subjects'
  | 'mcqs'
  | 'papers'
  | 'study-resources'
  | 'quiz'
  | 'mock'
  | 'css-prep'
  | 'nccia-prep'
  | 'daily-challenge'
  | 'leaderboard'
  | 'whats-new'
  | 'blog'
  | 'dashboard'
  | 'profile'
  | 'manage'
  | 'login'
  | 'admin-login'
  | 'privacy'
  | 'terms'
  | 'code-of-conduct'
  | 'cookies'
  | 'delete-account'
  | 'about'
  | 'contact';

export type PaymentMethod = 'JazzCash' | 'Easypaisa' | 'Bank Account';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  requestedRole?: UserRole;
  status?: AccountStatus;
  board: string;
  grade: string;
  preferredLanguage?: 'English' | 'Urdu';
  allowedStandards?: string[];
  allowedBoards?: string[];
  allowedSections?: TeacherSection[];
  parentEmail?: string;
  parentName?: string;
  notifyParent?: boolean;
  schoolName?: string;
  studentWhatsapp?: string;
  guardianWhatsapp?: string;
  sessionYear?: string;
  paymentMethod?: PaymentMethod | '';
  paymentReference?: string;
  studentFormCompleted?: boolean;
  photoURL?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Bookmark {
  id: string;
  questionId: string;
  subject: string;
  board: string;
  grade: string;
  questionText: string;
  createdAt?: unknown;
}

export interface TeacherAccount {
  id: string;
  email: string;
  displayName: string;
  allowedStandards: string[];
  allowedBoards: string[];
  allowedSections?: TeacherSection[];
  active: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface McqOption {
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  authorId: string;
  authorName: string;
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
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaperSection {
  heading: string;
  instructions: string;
  items: string[];
}

export interface ClassPaper {
  id: string;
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
  authorId: string;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudyResource {
  id: string;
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
  authorId: string;
  authorName: string;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BlogPost {
  id: string;
  title: string;
  category: BlogCategory;
  language: QuestionLanguage;
  summary: string;
  content: string;
  authorId: string;
  authorName: string;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeaderboardEntry {
  id: string;
  uid: string;
  displayName: string;
  board: string;
  grade: string;
  totalPoints: number;
  quizzesCompleted: number;
  averagePercentage: number;
  currentStreak: number;
  bestStreak: number;
  lastChallengeDate?: string;
  badges: string[];
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: 'new' | 'reviewed';
  createdAt?: unknown;
}

export interface QuizAttemptItem {
  questionId: string;
  questionText: string;
  subject: string;
  options: McqOption[];
  selectedIndices: number[];
  correctIndices: number[];
  isCorrect: boolean;
  marksAwarded: number;
  maxMarks: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  parentEmail?: string;
  title: string;
  board: string;
  grade: string;
  subject: string;
  totalQuestions: number;
  correctCount: number;
  autoScore: number;
  maxScore: number;
  percentage: number;
  durationSeconds: number;
  teacherReviewed: boolean;
  teacherMarks: number;
  teacherFeedback: string;
  gradedBy?: string;
  gradedByName?: string;
  parentNotified: boolean;
  status: 'auto_graded' | 'teacher_reviewed';
  items: QuizAttemptItem[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ParentNotification {
  id: string;
  studentId: string;
  studentName: string;
  parentEmail: string;
  attemptId: string;
  quizTitle: string;
  scoreText: string;
  teacherFeedback?: string;
  deliveryStatus: 'sent_smtp' | 'logged_no_smtp' | 'failed';
  sentByUid: string;
  createdAt?: unknown;
}

export type FinanceRecordType = 'fee_collection' | 'teacher_payout' | 'expense';

export type FinanceRecordStatus = 'paid' | 'pending' | 'refunded';

export type FinancePaymentMethod = PaymentMethod | 'Cash';

export type FinancePaymentTiming = 'online_checkout' | 'deposit_slip' | 'manual';

export interface FinanceRecord {
  id: string;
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
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentConfig {
  defaultSessionFee: number;
  jazzCashNumber?: string;
  jazzCashTitle?: string;
  easypaisaNumber?: string;
  easypaisaTitle?: string;
  bankName?: string;
  bankAccountTitle?: string;
  bankIban?: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export type AdminManageSection =
  | 'questions-mcqs'
  | 'questions-quiz'
  | 'questions-exams'
  | 'users'
  | 'finance'
  | 'reports'
  | 'papers'
  | 'resources'
  | 'blog'
  | 'grading'
  | 'inbox';

