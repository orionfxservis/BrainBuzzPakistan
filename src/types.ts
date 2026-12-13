export type UserRole = 'student' | 'teacher' | 'parent' | 'admin';

export type AccountStatus = 'pending' | 'approved' | 'hold';

export type TeacherSection = 'questions' | 'papers' | 'resources' | 'blog' | 'grading';

export const TEACHER_SECTION_OPTIONS: Array<{
  id: TeacherSection;
  label: string;
  description: string;
}> = [
  {
    id: 'questions',
    label: 'Question Bank (MCQs)',
    description: 'Create and manage MCQs for assigned boards and classes',
  },
  {
    id: 'papers',
    label: 'Class & Past Papers',
    description: 'Publish past papers, model papers, and syllabus guides',
  },
  {
    id: 'resources',
    label: 'Study Resources & PDFs',
    description: 'Upload study notes, formula sheets, and PDF attachments',
  },
  {
    id: 'blog',
    label: 'Blog & Announcements',
    description: 'Publish educational articles, guides, and exam alerts',
  },
  {
    id: 'grading',
    label: 'Mark Answers & Grading',
    description: 'Grade student quiz attempts and send parent remarks',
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
  | 'privacy'
  | 'terms'
  | 'code-of-conduct'
  | 'cookies'
  | 'delete-account'
  | 'about'
  | 'contact';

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
  board: string;
  grade: string;
  subject: string;
  year: string;
  paperType: PaperType;
  durationMinutes: number;
  totalMarks: number;
  sections: PaperSection[];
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
