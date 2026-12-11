export type UserRole = 'student' | 'teacher' | 'admin';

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

export type PageRoute =
  | 'home'
  | 'mcqs'
  | 'papers'
  | 'quiz'
  | 'mock'
  | 'css-prep'
  | 'nccia-prep'
  | 'whats-new'
  | 'dashboard'
  | 'profile'
  | 'manage'
  | 'login'
  | 'privacy'
  | 'terms'
  | 'delete-account'
  | 'about'
  | 'contact';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  board: string;
  grade: string;
  allowedStandards?: string[];
  parentEmail?: string;
  parentName?: string;
  notifyParent?: boolean;
  photoURL?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TeacherAccount {
  id: string;
  email: string;
  displayName: string;
  allowedStandards: string[];
  allowedBoards: string[];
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
  difficulty: Difficulty;
  language?: QuestionLanguage;
  questionText: string;
  options: McqOption[];
  explanation: string;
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
