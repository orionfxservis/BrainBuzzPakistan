import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  Inbox,
  Layers,
  Mail,
  Newspaper,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Target,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AdminFinanceSection } from '../components/AdminFinanceSection';
import { AdminReportsSection } from '../components/AdminReportsSection';
import { AdminUserManagementSection } from '../components/AdminUserManagementSection';
import {
  ALL_GRADES,
  BOARDS,
  CHAPTERS_BY_SUBJECT,
  PAPER_CATEGORY_OPTIONS,
  SUBJECTS,
  getGradesForBoard,
  getGradesForPaperCategory,
} from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import {
  trBlogCategory,
  trBoard,
  trDifficulty,
  trGrade,
  trPaperCategory,
  trPaperType,
  trQuestionLang,
  trResourceType,
  trSubject,
} from '../lib/i18n';
import { exportAttemptReportPdf } from '../lib/pdfExport';
import {
  ALL_TEACHER_SECTIONS,
  type AdminManageSection,
  type BlogCategory,
  type BlogPost,
  type ClassPaper,
  type Difficulty,
  type PaperCategory,
  type PaperSection,
  type PaperType,
  type Question,
  type QuestionLanguage,
  type QuizAttempt,
  type QuizAttemptItem,
  type ResourceType,
  type StudyResource,
  type TeacherSection,
} from '../types';

type ManageTab = AdminManageSection;

interface AnswerSlot {
  enabled: boolean;
  text: string;
  isCorrect: boolean;
}

const INITIAL_SLOTS: AnswerSlot[] = [
  { enabled: true, text: '', isCorrect: false },
  { enabled: true, text: '', isCorrect: false },
  { enabled: true, text: '', isCorrect: false },
  { enabled: true, text: '', isCorrect: false },
  { enabled: false, text: '', isCorrect: false },
];

interface EditablePaperSection {
  heading: string;
  instructions: string;
  itemsRaw: string;
}

const INITIAL_PAPER_SECTION: EditablePaperSection = {
  heading: 'Section A — Objective & Short Questions',
  instructions: 'Attempt all questions clearly.',
  itemsRaw: '',
};

const COMPETITIVE_PRESETS: Array<{
  id: string;
  en: string;
  ur: string;
  subject: string;
  chapter: string;
}> = [
  {
    id: 'css-mpt',
    en: 'CSS MPT Screening',
    ur: 'CSS ایم پی ٹی اسکریننگ',
    subject: 'General Knowledge',
    chapter: 'CSS MPT Screening',
  },
  {
    id: 'css-pak',
    en: 'CSS Pakistan Affairs',
    ur: 'CSS امورِ پاکستان',
    subject: 'Pakistan Studies',
    chapter: 'CSS Pakistan Affairs',
  },
  {
    id: 'css-eng',
    en: 'CSS English Precis',
    ur: 'CSS انگلش پریسی',
    subject: 'English',
    chapter: 'CSS English Precis & Composition',
  },
  {
    id: 'css-isl',
    en: 'CSS Islamic Studies',
    ur: 'CSS اسلامیات',
    subject: 'Islamic Studies',
    chapter: 'CSS Islamic Studies',
  },
  {
    id: 'nccia-peca',
    en: 'NCCIA PECA 2016 Law',
    ur: 'NCCIA سائبر قانون (PECA)',
    subject: 'Computer Science',
    chapter: 'NCCIA PECA 2016 & Cyber Law',
  },
  {
    id: 'nccia-forensics',
    en: 'NCCIA Cyber Forensics',
    ur: 'NCCIA ڈیجیٹل فرانزکس',
    subject: 'Computer Science',
    chapter: 'NCCIA Digital Forensics & Networking',
  },
];

interface ManagePageProps {
  initialSection?: AdminManageSection;
  sectionTriggerKey?: number;
  onSectionChange?: (section: AdminManageSection) => void;
}

export const ManagePage: React.FC<ManagePageProps> = ({
  initialSection,
  sectionTriggerKey,
  onSectionChange,
}) => {
  const { profile, isAdmin, isTeacherOrAdmin } = useAuth();
  const { isUrdu, t } = useLanguage();
  const {
    questions,
    papers,
    studyResources,
    blogPosts,
    contactMessages,
    attempts,
    notifications,
    allUsers,
    financeRecords,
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
    updateContactMessageStatus,
    deleteContactMessage,
    gradeAttempt,
  } = useData();

  const [tab, setTab] = useState<ManageTab>(initialSection || 'questions-mcqs');
  const questionFormRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (initialSection && sectionTriggerKey && sectionTriggerKey > 0) {
      setTab(initialSection);
    }
  }, [initialSection, sectionTriggerKey]);

  useEffect(() => {
    onSectionChange?.(tab);
  }, [tab, onSectionChange]);
  const paperFormRef = useRef<HTMLFormElement | null>(null);
  const paperFileInputRef = useRef<HTMLInputElement | null>(null);
  const resourceFormRef = useRef<HTMLFormElement | null>(null);
  const resourceFileInputRef = useRef<HTMLInputElement | null>(null);
  const blogFormRef = useRef<HTMLFormElement | null>(null);

  // Available standards, boards, and studio sections for the current user
  const permittedGrades = useMemo(() => {
    if (isAdmin) return ALL_GRADES;
    const assigned = profile?.allowedStandards || [];
    return assigned.length > 0 ? assigned : [];
  }, [isAdmin, profile]);

  const permittedBoards = useMemo<string[]>(() => {
    if (isAdmin) return BOARDS.map((b) => b.name);
    const assigned = profile?.allowedBoards;
    if (!assigned || assigned.length === 0 || assigned.includes('All Boards')) {
      return BOARDS.map((b) => b.name);
    }
    return BOARDS.map((b) => b.name).filter((name) => assigned.includes(name));
  }, [isAdmin, profile]);

  const permittedSections = useMemo<TeacherSection[]>(() => {
    if (isAdmin) return ALL_TEACHER_SECTIONS;
    if (profile?.allowedSections === undefined) return ALL_TEACHER_SECTIONS;
    return profile.allowedSections;
  }, [isAdmin, profile]);

  const canManageQuestions = isAdmin || permittedSections.includes('questions');
  const canManageCompetitive =
    canManageQuestions && (isAdmin || permittedBoards.includes('Competitive Exams'));

  const questionTabs = useMemo<Array<{ id: ManageTab; label: string }>>(() => {
    if (!canManageQuestions) return [];
    const list: Array<{ id: ManageTab; label: string }> = [
      {
        id: 'questions-mcqs',
        label: isUrdu
          ? `MCQs بینک (${questions.length})`
          : `MCQs Bank (${questions.length})`,
      },
      {
        id: 'questions-quiz',
        label: isUrdu ? 'آن لائن کوئز سوالات' : 'Online Quiz & Mock Pool',
      },
    ];
    if (canManageCompetitive) {
      const compCount = questions.filter((q) => q.board === 'Competitive Exams').length;
      list.push({
        id: 'questions-exams',
        label: isUrdu
          ? `CSS و NCCIA سوالات (${compCount})`
          : `CSS & NCCIA Prep (${compCount})`,
      });
    }
    return list;
  }, [canManageQuestions, canManageCompetitive, isUrdu, questions]);

  const mainSectionTabs = useMemo<Array<{ id: ManageTab; label: string }>>(() => {
    const base: Array<{ id: ManageTab; label: string }> = [];
    if (isAdmin || permittedSections.includes('papers')) {
      base.push({
        id: 'papers',
        label: isUrdu
          ? `پرانے اور کلاس پیپرز (${papers.length})`
          : `Past & Class Papers (${papers.length})`,
      });
    }
    if (isAdmin || permittedSections.includes('resources')) {
      base.push({
        id: 'resources',
        label: isUrdu
          ? `اسٹڈی نوٹس (${studyResources.length})`
          : `Study Resources (${studyResources.length})`,
      });
    }
    if (isAdmin || permittedSections.includes('blog')) {
      base.push({
        id: 'blog',
        label: isUrdu
          ? `بلاگ اور اعلانات (${blogPosts.length})`
          : `Blog & What's New (${blogPosts.length})`,
      });
    }
    if (isAdmin || permittedSections.includes('grading')) {
      base.push({
        id: 'grading',
        label: isUrdu
          ? `جوابات چیک کریں (${attempts.length})`
          : `Mark Answers (${attempts.length})`,
      });
    }
    if (isAdmin) {
      const newCount = contactMessages.filter((m) => m.status === 'new').length;
      base.push({
        id: 'inbox',
        label: isUrdu ? `رابطہ ان باکس (${newCount})` : `Contact Inbox (${newCount})`,
      });
    }
    return base;
  }, [
    isAdmin,
    isUrdu,
    permittedSections,
    papers.length,
    studyResources.length,
    blogPosts.length,
    attempts.length,
    contactMessages,
  ]);

  const adminOperationsTabs = useMemo<Array<{ id: ManageTab; label: string }>>(() => {
    if (!isAdmin) return [];
    return [
      {
        id: 'users',
        label: isUrdu
          ? `صارفین کا انتظام (${allUsers.length})`
          : `Manage Users (${allUsers.length})`,
      },
      {
        id: 'finance',
        label: isUrdu
          ? `مالیاتی انتظام (${financeRecords.length})`
          : `Manage Finance (${financeRecords.length})`,
      },
      {
        id: 'reports',
        label: isUrdu ? 'رپورٹس و تفصیلات' : 'Reports',
      },
    ];
  }, [isAdmin, isUrdu, allUsers.length, financeRecords.length]);

  const allAllowedTabs = useMemo(
    () => [...questionTabs, ...adminOperationsTabs, ...mainSectionTabs].map((item) => item.id),
    [questionTabs, adminOperationsTabs, mainSectionTabs]
  );

  useEffect(() => {
    if (allAllowedTabs.length > 0 && !allAllowedTabs.includes(tab)) {
      setTab(allAllowedTabs[0]);
    }
  }, [allAllowedTabs, tab]);

  const isQuestionTab =
    tab === 'questions-mcqs' || tab === 'questions-quiz' || tab === 'questions-exams';
  const isAdminOperationsTab =
    tab === 'users' || tab === 'finance' || tab === 'reports';
  const isMainContentTab =
    tab === 'papers' ||
    tab === 'resources' ||
    tab === 'blog' ||
    tab === 'grading' ||
    tab === 'inbox';

  // Question form state (Create + Edit/Update)
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [qBoard, setQBoard] = useState<string>(permittedBoards[0] || 'Federal Board');
  const [qGrade, setQGrade] = useState<string>(permittedGrades[0] || 'Grade 10');
  const [qSubject, setQSubject] = useState('Physics');
  const [qChapter, setQChapter] = useState('');
  const [qDifficulty, setQDifficulty] = useState<Difficulty>('Medium');
  const [qLanguage, setQLanguage] = useState<QuestionLanguage>('English');
  const [qMarks, setQMarks] = useState(1);
  const [qPublished, setQPublished] = useState(true);
  const [qText, setQText] = useState('');
  const [qUrduText, setQUrduText] = useState('');
  const [answerSlots, setAnswerSlots] = useState<AnswerSlot[]>(INITIAL_SLOTS);
  const [qExplanation, setQExplanation] = useState('');
  const [qUrduExplanation, setQUrduExplanation] = useState('');
  const [qMsg, setQMsg] = useState('');
  const [qError, setQError] = useState('');
  const [qSaving, setQSaving] = useState(false);

  // Question list filter & search state
  const [qFilterSearch, setQFilterSearch] = useState('');
  const [qFilterBoard, setQFilterBoard] = useState('');
  const [qFilterGrade, setQFilterGrade] = useState('');
  const [qFilterSubject, setQFilterSubject] = useState('');
  const [qFilterSource, setQFilterSource] = useState<'all' | 'live' | 'draft' | 'seed'>('all');
  const [qListLimit, setQListLimit] = useState(50);

  useEffect(() => {
    setQListLimit(50);
  }, [tab, qFilterSearch, qFilterBoard, qFilterGrade, qFilterSubject, qFilterSource]);

  // Auto-align Board/Filters when switching between MCQs, Quiz, and CSS/NCCIA tabs
  useEffect(() => {
    if (tab === 'questions-exams') {
      setQBoard('Competitive Exams');
      setQGrade('General');
      setQFilterBoard('Competitive Exams');
      setQFilterGrade('');
    } else if (tab === 'questions-mcqs' && qFilterBoard === 'Competitive Exams' && !editingQuestionId) {
      setQFilterBoard('');
    }
  }, [tab, editingQuestionId, qFilterBoard]);

  const qBoardGrades = useMemo(() => getGradesForBoard(qBoard), [qBoard]);

  const availableQGrades = useMemo(() => {
    if (isAdmin) return qBoardGrades;
    const matched = permittedGrades.filter((g) => qBoardGrades.includes(g));
    return matched.length > 0 ? matched : permittedGrades;
  }, [isAdmin, permittedGrades, qBoardGrades]);

  useEffect(() => {
    if (availableQGrades.length > 0 && !availableQGrades.includes(qGrade)) {
      setQGrade(availableQGrades[0]);
    }
  }, [availableQGrades, qGrade]);

  // Quiz readiness metric for the selected target in Quiz Questions tab
  const quizPoolCount = useMemo(
    () =>
      questions.filter(
        (q) =>
          q.isPublished &&
          (!qBoard || q.board === qBoard) &&
          (!qGrade || q.grade === qGrade) &&
          (!qSubject || q.subject === qSubject)
      ).length,
    [questions, qBoard, qGrade, qSubject]
  );

  // Filtered questions list for easy searching & updating
  const filteredQuestions = useMemo(() => {
    const s = qFilterSearch.trim().toLowerCase();
    const effectiveBoard = tab === 'questions-exams' ? 'Competitive Exams' : qFilterBoard;
    return questions.filter((q) => {
      if (effectiveBoard && q.board !== effectiveBoard) return false;
      if (qFilterGrade && q.grade !== qFilterGrade) return false;
      if (qFilterSubject && q.subject !== qFilterSubject) return false;
      if (qFilterSource === 'live' && q.id.startsWith('seed_')) return false;
      if (qFilterSource === 'seed' && !q.id.startsWith('seed_')) return false;
      if (qFilterSource === 'draft' && q.isPublished) return false;
      if (s) {
        const hay = [
          q.questionText,
          q.urduQuestionText || '',
          q.chapter || '',
          q.subject,
          q.board,
          q.grade,
          q.explanation,
          ...q.options.map((o) => o.text),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
  }, [questions, tab, qFilterSearch, qFilterBoard, qFilterGrade, qFilterSubject, qFilterSource]);

  const liveQuestionCount = useMemo(
    () => questions.filter((q) => !q.id.startsWith('seed_')).length,
    [questions]
  );

  // Class & Past Papers form state (Create + Edit/Update + Multi-section)
  const [editingPaperId, setEditingPaperId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pCategory, setPCategory] = useState<PaperCategory>('Standard / Board Papers');
  const [pBoard, setPBoard] = useState('Sindh Board');
  const [pGrade, setPGrade] = useState('Grade 10');
  const [pSubject, setPSubject] = useState('Physics');
  const [pYear, setPYear] = useState('2026');
  const [pType, setPType] = useState<PaperType>('Past Paper');
  const [pDuration, setPDuration] = useState(180);
  const [pTotalMarks, setPTotalMarks] = useState(85);
  const [pPublished, setPPublished] = useState(true);
  const [pSections, setPSections] = useState<EditablePaperSection[]>([INITIAL_PAPER_SECTION]);
  const [pFileUrl, setPFileUrl] = useState('');
  const [pFileName, setPFileName] = useState('');
  const [pUploading, setPUploading] = useState(false);
  const [pMsg, setPMsg] = useState('');
  const [pError, setPError] = useState('');
  const [pSaving, setPSaving] = useState(false);
  const [pFilterSearch, setPFilterSearch] = useState('');
  const [pFilterCategory, setPFilterCategory] = useState<PaperCategory | ''>('');
  const [pFilterType, setPFilterType] = useState('');
  const [pFilterBoard, setPFilterBoard] = useState('');

  const availablePGrades = useMemo(
    () => getGradesForPaperCategory(pBoard, pCategory),
    [pBoard, pCategory]
  );

  const filteredPapers = useMemo(() => {
    const s = pFilterSearch.trim().toLowerCase();
    return papers.filter((p) => {
      if (pFilterCategory && (p.paperCategory || 'Standard / Board Papers') !== pFilterCategory) {
        return false;
      }
      if (pFilterType && p.paperType !== pFilterType) return false;
      if (pFilterBoard && p.board !== pFilterBoard) return false;
      if (
        s &&
        !`${p.title} ${p.paperCategory || ''} ${p.subject} ${p.board} ${p.grade} ${p.year}`
          .toLowerCase()
          .includes(s)
      ) {
        return false;
      }
      return true;
    });
  }, [papers, pFilterSearch, pFilterCategory, pFilterType, pFilterBoard]);

  // Study Resources form state (Create + Edit/Update)
  const [editingResourceId, setEditingResourceId] = useState<string | null>(null);
  const [rTitle, setRTitle] = useState('');
  const [rBoard, setRBoard] = useState('Federal Board');
  const [rGrade, setRGrade] = useState('Grade 10');
  const [rSubject, setRSubject] = useState('Physics');
  const [rChapter, setRChapter] = useState('');
  const [rType, setRType] = useState<ResourceType>('Notes');
  const [rLanguage, setRLanguage] = useState<QuestionLanguage>('English');
  const [rContent, setRContent] = useState('');
  const [rFileUrl, setRFileUrl] = useState('');
  const [rFileName, setRFileName] = useState('');
  const [rPublished, setRPublished] = useState(true);
  const [rUploading, setRUploading] = useState(false);
  const [rSaving, setRSaving] = useState(false);
  const [rMsg, setRMsg] = useState('');
  const [rFilterSearch, setRFilterSearch] = useState('');

  const filteredResources = useMemo(() => {
    const s = rFilterSearch.trim().toLowerCase();
    if (!s) return studyResources;
    return studyResources.filter((r) =>
      `${r.title} ${r.subject} ${r.board} ${r.resourceType}`.toLowerCase().includes(s)
    );
  }, [studyResources, rFilterSearch]);

  // Blog Post form state (Create + Edit/Update)
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [bTitle, setBTitle] = useState('');
  const [bCategory, setBCategory] = useState<BlogCategory>('Study Guide');
  const [bLanguage, setBLanguage] = useState<QuestionLanguage>('English');
  const [bSummary, setBSummary] = useState('');
  const [bContent, setBContent] = useState('');
  const [bPublished, setBPublished] = useState(true);
  const [bSaving, setBSaving] = useState(false);
  const [bMsg, setBMsg] = useState('');
  const [bFilterSearch, setBFilterSearch] = useState('');

  const filteredBlogPosts = useMemo(() => {
    const s = bFilterSearch.trim().toLowerCase();
    if (!s) return blogPosts;
    return blogPosts.filter((b) =>
      `${b.title} ${b.category} ${b.summary}`.toLowerCase().includes(s)
    );
  }, [blogPosts, bFilterSearch]);

  // Grading state
  const [gradingAttempt, setGradingAttempt] = useState<QuizAttempt | null>(null);
  const [gradingItems, setGradingItems] = useState<QuizAttemptItem[]>([]);
  const [gradingMarks, setGradingMarks] = useState(0);
  const [gradingFeedback, setGradingFeedback] = useState('');
  const [notifyParentNow, setNotifyParentNow] = useState(true);
  const [gradingMsg, setGradingMsg] = useState('');
  const [gradingSaving, setGradingSaving] = useState(false);

  if (!isTeacherOrAdmin) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-md mx-auto text-center space-y-3">
          <div className="text-4xl">🔐</div>
          <h1 className="text-2xl font-extrabold">
            {t('Teacher & Admin Access Only', 'صرف اساتذہ اور ایڈمن کے لیے رسائی')}
          </h1>
          <p className="text-sm text-[var(--mut)]">
            {t(
              'Ask an administrator to create your Teacher account and assign your teaching standards to enter questions and mark answers.',
              'سوالات شامل کرنے اور جوابات چیک کرنے کے لیے ایڈمنسٹریٹر سے اپنا ٹیچر اکاؤنٹ اور تدریسی جماعتیں تفویض کروائیں۔'
            )}
          </p>
        </div>
      </section>
    );
  }

  const enabledCount = answerSlots.filter((s) => s.enabled).length;

  const setEnabledOptionsCount = (count: number) => {
    setAnswerSlots((prev) =>
      prev.map((slot, idx) => ({
        ...slot,
        enabled: idx < count,
        isCorrect: idx < count ? slot.isCorrect : false,
      }))
    );
  };

  const toggleSlotEnabled = (idx: number, enabled: boolean) => {
    setAnswerSlots((prev) =>
      prev.map((slot, i) =>
        i === idx ? { ...slot, enabled, isCorrect: enabled ? slot.isCorrect : false } : slot
      )
    );
  };

  const resetQuestionEditor = (keepScope = true) => {
    setEditingQuestionId(null);
    if (!keepScope) {
      setQBoard(tab === 'questions-exams' ? 'Competitive Exams' : permittedBoards[0] || 'Federal Board');
      setQGrade(tab === 'questions-exams' ? 'General' : permittedGrades[0] || 'Grade 10');
      setQSubject('Physics');
      setQChapter('');
    }
    setQText('');
    setQUrduText('');
    setAnswerSlots((prev) =>
      prev.map((slot) => ({ ...slot, text: '', isCorrect: false }))
    );
    setQExplanation('');
    setQUrduExplanation('');
    setQPublished(true);
    setQError('');
  };

  const loadQuestionIntoForm = (q: Question, asClone: boolean) => {
    setQMsg('');
    setQError('');
    setEditingQuestionId(asClone ? null : q.id);
    setQBoard(
      isAdmin || permittedBoards.includes(q.board) ? q.board : permittedBoards[0] || q.board
    );
    setQGrade(
      isAdmin || permittedGrades.includes(q.grade) ? q.grade : permittedGrades[0] || q.grade
    );
    setQSubject(q.subject);
    setQChapter(q.chapter || '');
    setQDifficulty(q.difficulty || 'Medium');
    setQLanguage(q.language || 'English');
    setQMarks(q.marks || 1);
    setQPublished(q.isPublished);
    setQText(q.questionText);
    setQUrduText(q.urduQuestionText || '');
    setQExplanation(q.explanation || '');
    setQUrduExplanation(q.urduExplanation || '');

    const padded: AnswerSlot[] = [0, 1, 2, 3, 4].map((idx) => {
      const opt = q.options[idx];
      if (opt) {
        return { enabled: true, text: opt.text, isCorrect: opt.isCorrect };
      }
      return { enabled: false, text: '', isCorrect: false };
    });
    setAnswerSlots(padded);

    questionFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setQMsg('');
    setQError('');

    if (!isAdmin && permittedGrades.length === 0) {
      setQError(
        t(
          'No standards assigned to your teacher account yet. Contact your Admin.',
          'آپ کے ٹیچر اکاؤنٹ کو ابھی کوئی جماعت تفویض نہیں کی گئی۔ ایڈمن سے رابطہ کریں۔'
        )
      );
      return;
    }

    if (qText.trim().length < 3) {
      setQError(
        t(
          'Please enter a question (at least 3 characters).',
          'براہ کرم سوال کا متن درج کریں (کم از کم 3 حروف)۔'
        )
      );
      return;
    }

    const enabledOptions = answerSlots.filter((s) => s.enabled);
    if (enabledOptions.length < 2) {
      setQError(
        t(
          'Enable at least 2 of the 5 answer checkbox options.',
          '5 میں سے کم از کم 2 جوابی آپشنز فعال کریں۔'
        )
      );
      return;
    }
    if (enabledOptions.some((o) => !o.text.trim())) {
      setQError(
        t(
          `Fill in text for all ${enabledOptions.length} enabled answer options.`,
          `تمام ${enabledOptions.length} فعال جوابی آپشنز پُر کریں۔`
        )
      );
      return;
    }
    if (!enabledOptions.some((o) => o.isCorrect)) {
      setQError(
        t(
          'Tick the Correct Answer checkbox for at least one enabled option.',
          'کم از کم ایک فعال آپشن کے لیے "درست جواب" کا خانہ منتخب کریں۔'
        )
      );
      return;
    }

    const payload = {
      board: qBoard,
      grade: qGrade,
      subject: qSubject,
      chapter: qChapter || undefined,
      difficulty: qDifficulty,
      language: qLanguage,
      marks: qMarks,
      questionText: qText,
      urduQuestionText: qUrduText || undefined,
      options: enabledOptions.map((o) => ({
        text: o.text.trim(),
        isCorrect: o.isCorrect,
      })),
      explanation: qExplanation,
      urduExplanation: qUrduExplanation || undefined,
      isPublished: qPublished,
    };

    setQSaving(true);
    try {
      if (editingQuestionId) {
        await updateQuestion(editingQuestionId, payload);
        setQMsg(
          t(
            `✓ Question updated for ${qBoard} · ${qGrade} (${qSubject})!`,
            `✓ ${trBoard(qBoard, true)} · ${trGrade(qGrade, true)} (${trSubject(qSubject, true)}) کا سوال اپڈیٹ ہو گیا!`
          )
        );
        resetQuestionEditor(true);
      } else {
        await addQuestion(payload);
        setQMsg(
          t(
            `✓ Question saved with ${enabledOptions.length} options for ${qGrade}! Ready in MCQs Bank & Online Quiz.`,
            `✓ ${trGrade(qGrade, true)} کے لیے ${enabledOptions.length} آپشنز کے ساتھ سوال محفوظ ہو گیا! MCQs بینک اور کوئز میں شامل ہو گیا۔`
          )
        );
        resetQuestionEditor(true);
      }
    } catch (err) {
      setQError(
        err instanceof Error
          ? err.message
          : t('Unable to save question.', 'سوال محفوظ نہیں ہو سکا۔')
      );
    } finally {
      setQSaving(false);
    }
  };

  // Papers handlers
  const handlePaperFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPMsg('');
    setPError('');
    setPUploading(true);
    try {
      const uploaded = await uploadClassPaperFile(file);
      setPFileUrl(uploaded.fileUrl);
      setPFileName(uploaded.fileName);
      setPMsg(
        t(
          `✓ Uploaded question paper file: ${uploaded.fileName}`,
          `✓ سوالنامہ فائل کامیابی سے اپ لوڈ ہو گئی: ${uploaded.fileName}`
        )
      );
    } catch (err) {
      setPError(
        err instanceof Error
          ? err.message
          : t('Question paper upload failed.', 'سوالنامہ فائل اپ لوڈ ناکام رہی۔')
      );
    } finally {
      setPUploading(false);
      if (paperFileInputRef.current) {
        paperFileInputRef.current.value = '';
      }
    }
  };

  const resetPaperEditor = () => {
    setEditingPaperId(null);
    setPTitle('');
    setPSections([{ ...INITIAL_PAPER_SECTION }]);
    setPFileUrl('');
    setPFileName('');
    setPPublished(true);
    setPError('');
    if (paperFileInputRef.current) {
      paperFileInputRef.current.value = '';
    }
  };

  const loadPaperIntoForm = (paper: ClassPaper, asClone: boolean) => {
    setPMsg('');
    setPError('');
    setEditingPaperId(asClone ? null : paper.id);
    setPTitle(asClone ? `${paper.title} (Copy)` : paper.title);
    setPCategory(paper.paperCategory || 'Standard / Board Papers');
    setPBoard(paper.board);
    setPGrade(paper.grade);
    setPSubject(paper.subject);
    setPYear(paper.year);
    setPType(paper.paperType);
    setPDuration(paper.durationMinutes);
    setPTotalMarks(paper.totalMarks);
    setPPublished(paper.isPublished);
    setPFileUrl(paper.fileUrl || '');
    setPFileName(paper.fileName || '');
    setPSections(
      paper.sections.length > 0
        ? paper.sections.map((s) => ({
            heading: s.heading,
            instructions: s.instructions,
            itemsRaw: s.items.join('\n'),
          }))
        : [{ ...INITIAL_PAPER_SECTION }]
    );
    paperFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const applyPaperPreset = (type: PaperType, isCompetitive = false) => {
    setEditingPaperId(null);
    setPCategory('Standard / Board Papers');
    setPType(type);
    if (isCompetitive) {
      setPBoard('Competitive Exams');
      setPGrade('General');
      setPSubject('General Knowledge');
    }
  };

  const handleSavePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    setPMsg('');
    setPError('');

    const parsedSections: PaperSection[] = pSections
      .map((s) => ({
        heading: s.heading.trim() || 'Section A',
        instructions: s.instructions.trim(),
        items: s.itemsRaw
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 30),
      }))
      .filter((s) => s.items.length > 0);

    if (pTitle.trim().length < 3 || (parsedSections.length === 0 && !pFileUrl)) {
      setPError(
        t(
          'Enter a paper title (3+ chars) and either upload a Question Paper file or add at least one question/line inside a section.',
          'پرچے کا عنوان (کم از کم 3 حروف) درج کریں اور سوالنامہ فائل اپ لوڈ کریں یا سیکشن میں کم از کم ایک سوال لکھیں۔'
        )
      );
      return;
    }

    const finalSections: PaperSection[] =
      parsedSections.length > 0
        ? parsedSections
        : [
            {
              heading: t('Uploaded Question Paper', 'اپ لوڈ کردہ سوالنامہ'),
              instructions: t(
                'Open or download the attached question paper file.',
                'منسلک سوالنامہ فائل کھولیں یا ڈاؤن لوڈ کریں۔'
              ),
              items: [],
            },
          ];

    const payload = {
      title: pTitle,
      paperCategory: pCategory,
      board: pBoard,
      grade: pGrade,
      subject: pSubject,
      year: pYear,
      paperType: pType,
      durationMinutes: pDuration,
      totalMarks: pTotalMarks,
      sections: finalSections,
      fileUrl: pFileUrl || undefined,
      fileName: pFileName || undefined,
      isPublished: pPublished,
    };

    setPSaving(true);
    try {
      if (editingPaperId) {
        await updateClassPaper(editingPaperId, payload);
        setPMsg(t('✓ Paper updated successfully!', '✓ پیپر کامیابی سے اپڈیٹ ہو گیا!'));
      } else {
        await addClassPaper(payload);
        setPMsg(t('✓ Paper published successfully!', '✓ پیپر کامیابی سے شائع ہو گیا!'));
      }
      resetPaperEditor();
    } catch (err) {
      setPError(
        err instanceof Error ? err.message : t('Unable to save paper.', 'پیپر محفوظ نہیں ہو سکا۔')
      );
    } finally {
      setPSaving(false);
    }
  };

  // Study Resource handlers
  const handleResourceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRMsg('');
    setRUploading(true);
    try {
      const uploaded = await uploadResourceFile(file);
      setRFileUrl(uploaded.fileUrl);
      setRFileName(uploaded.fileName);
      setRMsg(
        t(
          `✓ Uploaded ${uploaded.fileName} to Firebase Storage.`,
          `✓ ${uploaded.fileName} کامیابی سے اپ لوڈ ہو گئی۔`
        )
      );
    } catch (err) {
      setRMsg(err instanceof Error ? err.message : t('File upload failed.', 'فائل اپ لوڈ ناکام رہی۔'));
    } finally {
      setRUploading(false);
      if (resourceFileInputRef.current) {
        resourceFileInputRef.current.value = '';
      }
    }
  };

  const resetResourceEditor = () => {
    setEditingResourceId(null);
    setRTitle('');
    setRChapter('');
    setRContent('');
    setRFileUrl('');
    setRFileName('');
    setRPublished(true);
    if (resourceFileInputRef.current) {
      resourceFileInputRef.current.value = '';
    }
  };

  const loadResourceIntoForm = (res: StudyResource, asClone: boolean) => {
    setRMsg('');
    setEditingResourceId(asClone ? null : res.id);
    setRTitle(asClone ? `${res.title} (Copy)` : res.title);
    setRBoard(res.board);
    setRGrade(res.grade);
    setRSubject(res.subject);
    setRChapter(res.chapter || '');
    setRType(res.resourceType);
    setRLanguage(res.language);
    setRContent(res.content);
    setRFileUrl(res.fileUrl || '');
    setRFileName(res.fileName || '');
    setRPublished(res.isPublished);
    resourceFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveStudyResource = async (e: React.FormEvent) => {
    e.preventDefault();
    setRMsg('');
    if (rTitle.trim().length < 3 || rContent.trim().length < 5) {
      setRMsg(
        t(
          'Enter a resource title (3+ chars) and at least 5 characters of study content.',
          'نوٹس کا عنوان (3+ حروف) اور کم از کم 5 حروف پر مشتمل مواد درج کریں۔'
        )
      );
      return;
    }
    const payload = {
      title: rTitle,
      board: rBoard,
      grade: rGrade,
      subject: rSubject,
      chapter: rChapter || undefined,
      resourceType: rType,
      language: rLanguage,
      content: rContent,
      fileUrl: rFileUrl || undefined,
      fileName: rFileName || undefined,
      isPublished: rPublished,
    };
    setRSaving(true);
    try {
      if (editingResourceId) {
        await updateStudyResource(editingResourceId, payload);
        setRMsg(t('✓ Study resource updated!', '✓ اسٹڈی نوٹس اپڈیٹ ہو گئے!'));
      } else {
        await addStudyResource(payload);
        setRMsg(t('✓ Study resource published!', '✓ اسٹڈی نوٹس شائع ہو گئے!'));
      }
      resetResourceEditor();
    } catch (err) {
      setRMsg(
        err instanceof Error
          ? err.message
          : t('Unable to save study resource.', 'اسٹڈی نوٹس محفوظ نہیں ہو سکے۔')
      );
    } finally {
      setRSaving(false);
    }
  };

  // Blog handlers
  const resetBlogEditor = () => {
    setEditingBlogId(null);
    setBTitle('');
    setBSummary('');
    setBContent('');
    setBPublished(true);
  };

  const loadBlogIntoForm = (post: BlogPost, asClone: boolean) => {
    setBMsg('');
    setEditingBlogId(asClone ? null : post.id);
    setBTitle(asClone ? `${post.title} (Copy)` : post.title);
    setBCategory(post.category);
    setBLanguage(post.language);
    setBSummary(post.summary);
    setBContent(post.content);
    setBPublished(post.isPublished);
    blogFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setBMsg('');
    if (bTitle.trim().length < 3 || bSummary.trim().length < 5 || bContent.trim().length < 10) {
      setBMsg(
        t(
          'Enter an article title (3+ chars), summary (5+ chars), and body content (10+ chars).',
          'مضمون کا عنوان، خلاصہ (5+ حروف) اور مکمل متن (10+ حروف) درج کریں۔'
        )
      );
      return;
    }
    const payload = {
      title: bTitle,
      category: bCategory,
      language: bLanguage,
      summary: bSummary,
      content: bContent,
      isPublished: bPublished,
    };
    setBSaving(true);
    try {
      if (editingBlogId) {
        await updateBlogPost(editingBlogId, payload);
        setBMsg(t('✓ Blog article updated!', '✓ بلاگ مضمون اپڈیٹ ہو گیا!'));
      } else {
        await addBlogPost(payload);
        setBMsg(t('✓ Blog article published!', '✓ بلاگ مضمون شائع ہو گیا!'));
      }
      resetBlogEditor();
    } catch (err) {
      setBMsg(
        err instanceof Error ? err.message : t('Unable to save article.', 'مضمون محفوظ نہیں ہو سکا۔')
      );
    } finally {
      setBSaving(false);
    }
  };

  // Grading handlers
  const openGrading = (attempt: QuizAttempt) => {
    setGradingAttempt(attempt);
    setGradingItems(attempt.items.map((it) => ({ ...it })));
    setGradingMarks(attempt.teacherReviewed ? attempt.teacherMarks : attempt.autoScore);
    setGradingFeedback(attempt.teacherFeedback || '');
    setNotifyParentNow(Boolean(attempt.parentEmail));
    setGradingMsg('');
  };

  const toggleItemMark = (idx: number) => {
    setGradingItems((prev) => {
      const next = prev.map((it, i) => {
        if (i !== idx) return it;
        const awarded = it.marksAwarded > 0 ? 0 : it.maxMarks;
        return { ...it, marksAwarded: awarded, isCorrect: awarded > 0 };
      });
      const sum = next.reduce((acc, it) => acc + it.marksAwarded, 0);
      setGradingMarks(sum);
      return next;
    });
  };

  const saveGrade = async () => {
    if (!gradingAttempt) return;
    setGradingSaving(true);
    setGradingMsg('');
    try {
      const res = await gradeAttempt({
        attempt: gradingAttempt,
        teacherMarks: gradingMarks,
        teacherFeedback: gradingFeedback,
        updatedItems: gradingItems,
        notifyParentNow,
      });
      setGradingMsg(
        res.emailMessage
          ? t(`✓ Grade saved! ${res.emailMessage}`, `✓ نمبر محفوظ ہو گئے! ${res.emailMessage}`)
          : t(
              '✓ Grade saved and student report updated!',
              '✓ نمبر محفوظ ہو گئے اور طالب علم کی رپورٹ اپڈیٹ ہو گئی!'
            )
      );
      setGradingAttempt(null);
    } catch (err) {
      setGradingMsg(
        err instanceof Error ? err.message : t('Failed to save grade.', 'نمبر محفوظ نہیں ہو سکے۔')
      );
    } finally {
      setGradingSaving(false);
    }
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-8 space-y-6 text-start">
      {/* Header & Live Counts */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight m-0">
            {isAdmin
              ? isQuestionTab
                ? t('Questions Bank', 'سوالات کا بینک')
                : isAdminOperationsTab
                ? t('Users, Finance & Reports', 'صارفین، مالیات اور رپورٹس')
                : t('Papers & Content', 'پرچے اور مواد')
              : t('Teacher Studio', 'ٹیچر اسٹوڈیو')}
          </h1>
          <p className="a text-sm text-[var(--mut)] mt-1 m-0">
            {isAdmin
              ? isQuestionTab
                ? t(
                    'Manage MCQs across all boards, classes, and subjects — add, update, edit, clone, or delete questions.',
                    'تمام بورڈز، جماعتوں اور مضامین کے MCQs منظم کریں — سوالات شامل، اپڈیٹ، ترمیم یا حذف کریں۔'
                  )
                : isAdminOperationsTab
                ? t(
                    'Manage Students, Teachers & Parents, monitor automatic fee sync, payouts & expenses, and generate financial/enrollment reports.',
                    'طلباء، اساتذہ اور والدین کا انتظام کریں، فیس وصولی و اخراجات دیکھیں اور تفصیلی رپورٹس بنائیں۔'
                  )
                : t(
                    'Manage Past & Class Papers, Study Resources, Blog & What\'s New, Student Grading, and Contact Inbox.',
                    'پرانے اور کلاس پرچے، اسٹڈی نوٹس، بلاگ و اعلانات، جوابات کی جانچ اور رابطہ ان باکس منظم کریں۔'
                  )
              : `${t('Assigned Standards:', 'تفویض کردہ جماعتیں:')} ${
                  permittedGrades.length
                    ? permittedGrades.map((g) => trGrade(g, isUrdu)).join('، ')
                    : t('None assigned yet', 'ابھی کوئی تفویض نہیں')
                }`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-bold text-[var(--mut)] tabular-nums">
          {(!isAdmin || isQuestionTab) && (
            <span>
              <strong className="text-[var(--ink)]">{questions.length}</strong>{' '}
              {t('Questions', 'سوالات')} ({liveQuestionCount} {t('live', 'لائیو')})
            </span>
          )}
          {isAdmin && isAdminOperationsTab && (
            <>
              <span>
                <strong className="text-[var(--ink)]">{allUsers.length}</strong>{' '}
                {t('Users', 'صارفین')}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="text-[var(--ink)]">{financeRecords.length}</strong>{' '}
                {t('Finance Records', 'مالیاتی ریکارڈ')}
              </span>
            </>
          )}
          {(!isAdmin || isMainContentTab) && (
            <>
              {!isAdmin && <span aria-hidden="true">·</span>}
              <span>
                <strong className="text-[var(--ink)]">{papers.length}</strong>{' '}
                {t('Papers', 'پرچے')}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="text-[var(--ink)]">{studyResources.length}</strong>{' '}
                {t('Resources', 'نوٹس')}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="text-[var(--ink)]">{attempts.length}</strong>{' '}
                {t('Submissions', 'ٹیسٹ')}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Separated Workspace Switchers */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {questionTabs.length > 0 && (!isAdmin || isQuestionTab) && (
          <div className={`${isAdmin ? 'xl:col-span-12' : 'xl:col-span-5'} rounded-2xl border border-[var(--ln)] bg-[var(--surface)] p-3.5 space-y-2.5`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--co)]">
                <ClipboardList className="w-4 h-4 shrink-0" />
                <span>{t('Questions (All Classes & Subjects)', 'سوالات (تمام جماعتیں اور مضامین)')}</span>
              </div>
              <span className="text-[11px] font-semibold text-[var(--mut)]">
                {t('Separate Section', 'علیحدہ سیکشن')}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl" style={{ background: 'var(--track)' }}>
              {questionTabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold cursor-pointer border-0 transition-all whitespace-nowrap shrink-0 ${
                    tab === item.id
                      ? 'bg-[var(--surface)] text-[var(--co)] shadow-sm'
                      : 'bg-transparent text-[var(--mut)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {isAdmin && adminOperationsTabs.length > 0 && isAdminOperationsTab && (
          <div className="xl:col-span-12 rounded-2xl border border-[var(--ln)] bg-[var(--surface)] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--su)]">
                <Users className="w-4 h-4 shrink-0 text-[var(--co)]" />
                <span>{t('Users, Finance & Reports', 'صارفین، مالیات اور رپورٹس')}</span>
              </div>
              <span className="text-[11px] font-semibold text-[var(--mut)]">
                {t('Admin Sections', 'ایڈمن سیکشنز')}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl" style={{ background: 'var(--track)' }}>
              {adminOperationsTabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold cursor-pointer border-0 transition-all whitespace-nowrap shrink-0 ${
                    tab === item.id
                      ? 'bg-[var(--surface)] text-[var(--co)] shadow-sm'
                      : 'bg-transparent text-[var(--mut)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.id === 'users' && <Users className="w-3.5 h-3.5" />}
                  {item.id === 'finance' && <Wallet className="w-3.5 h-3.5" />}
                  {item.id === 'reports' && <BarChart3 className="w-3.5 h-3.5" />}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {mainSectionTabs.length > 0 && (!isAdmin || isMainContentTab) && (
          <div
            className={`${
              isAdmin
                ? 'xl:col-span-12'
                : questionTabs.length > 0
                ? 'xl:col-span-7'
                : 'xl:col-span-12'
            } rounded-2xl border border-[var(--ln)] bg-[var(--surface)] p-3.5 space-y-2.5`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--te)]">
                <Layers className="w-4 h-4 shrink-0" />
                <span>
                  {t(
                    'Papers, Study Resources, Blogs, Grading & Inbox',
                    'پرچے، اسٹڈی نوٹس، بلاگ، گریڈنگ اور ان باکس'
                  )}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl" style={{ background: 'var(--track)' }}>
              {mainSectionTabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold cursor-pointer border-0 transition-all whitespace-nowrap shrink-0 ${
                    tab === item.id
                      ? 'bg-[var(--surface)] text-[var(--te)] shadow-sm'
                      : 'bg-transparent text-[var(--mut)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {!isAdmin && allAllowedTabs.length === 0 && (
        <div className="bb-panel a text-center space-y-2 py-8">
          <h2 className="text-xl font-extrabold m-0">
            {t('No Studio Sections Assigned Yet', 'ابھی کوئی اسٹوڈیو سیکشن تفویض نہیں ہوا')}
          </h2>
          <p className="text-sm text-[var(--mut)] m-0">
            {t(
              'Ask an administrator to assign your permitted sections in Manage Users.',
              'ایڈمنسٹریٹر سے صارفین کے انتظام میں اپنے سیکشنز مقرر کروائیں۔'
            )}
          </p>
        </div>
      )}

      {/* =====================================================================
          SEPARATE ADMIN SECTION: MANAGE USERS (STUDENTS, TEACHERS, PARENTS)
         ===================================================================== */}
      {tab === 'users' && isAdmin && <AdminUserManagementSection />}

      {/* =====================================================================
          SEPARATE ADMIN SECTION: MANAGE FINANCE (FEES, PAYOUTS, EXPENSES)
         ===================================================================== */}
      {tab === 'finance' && isAdmin && <AdminFinanceSection />}

      {/* =====================================================================
          SEPARATE ADMIN SECTION: REPORTS (STUDENTS, SESSIONS, FEES, PAYOUTS, EXPENSES)
         ===================================================================== */}
      {tab === 'reports' && isAdmin && <AdminReportsSection />}

      {/* =====================================================================
          SEPARATE QUESTIONS WORKSPACE: MCQs Bank / Online Quiz Pool / CSS & NCCIA
         ===================================================================== */}
      {isQuestionTab && canManageQuestions && (
        <div className="space-y-5">
          {/* Context Header specific to selected Questions sub-section */}
          <div className="rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--ink)]">
                {tab === 'questions-mcqs' && <ClipboardList className="w-4 h-4 text-[var(--co)]" />}
                {tab === 'questions-quiz' && <Target className="w-4 h-4 text-[var(--te)]" />}
                {tab === 'questions-exams' && <ShieldCheck className="w-4 h-4 text-[var(--co)]" />}
                <span>
                  {tab === 'questions-mcqs' &&
                    t('MCQs Bank Manager (All Boards & Classes)', 'MCQs بینک مینیجر (تمام بورڈز اور جماعتیں)')}
                  {tab === 'questions-quiz' &&
                    t('Online Quiz & Timed Mock Test Pool', 'آن لائن کوئز اور ٹائمڈ ماک ٹیسٹ پول')}
                  {tab === 'questions-exams' &&
                    t('CSS & NCCIA Competitive Exam Questions', 'CSS اور NCCIA مسابقتی امتحانی سوالات')}
                </span>
              </div>
              <p className="text-xs text-[var(--mut)] m-0 leading-relaxed">
                {tab === 'questions-mcqs' &&
                  t(
                    'Enter new MCQs or click Edit on any saved question to update its wording, Urdu translation, options, correct answers, or explanation. Every published MCQ automatically feeds MCQs Bank, Online Quiz, and Daily Challenge.',
                    'نئے MCQs شامل کریں یا کسی بھی محفوظ سوال پر "ترمیم" کلک کر کے متن، اردو ترجمہ، آپشنز، درست جواب یا وضاحت اپڈیٹ کریں۔ ہر شائع شدہ MCQ خودکار طور پر MCQs بینک، آن لائن کوئز اور ڈیلی چیلنج میں شامل ہو جاتا ہے۔'
                  )}
                {tab === 'questions-quiz' &&
                  t(
                    'Online Practice Quizzes and Timed Mock Tests pull directly from published questions matching Board, Grade, and Subject. Pick a Quiz target below to check how many questions are live and add or edit questions for that quiz.',
                    'آن لائن پریکٹس کوئز اور ٹائمڈ ماک ٹیسٹ بورڈ، جماعت اور مضمون کے مطابق شائع شدہ سوالات سے بنتے ہیں۔ نیچے کوئز کا ہدف منتخب کر کے دستیاب سوالات دیکھیں اور نئے یا موجودہ سوالات شامل/اپڈیٹ کریں۔'
                  )}
                {tab === 'questions-exams' &&
                  t(
                    'Pre-scoped to Competitive Exams (FPSC / CSS / NCCIA). Select a track preset below to add or update questions for CSS Prep and NCCIA Prep pages.',
                    'مسابقتی امتحانات (FPSC / CSS / NCCIA) کے لیے مخصوص۔ CSS اور NCCIA تیاری کے صفحات کے لیے سوالات شامل یا اپڈیٹ کرنے کے لیے نیچے کوئی شعبہ منتخب کریں۔'
                  )}
              </p>
            </div>

            {tab === 'questions-quiz' && (
              <div className="rounded-xl border border-[var(--ln)] bg-[var(--surface)] px-4 py-2.5 text-xs space-y-1 shrink-0">
                <div className="text-[var(--mut)] font-semibold">
                  {t('Selected Quiz Pool Readiness', 'منتخب کوئز کے لیے دستیاب سوالات')}
                </div>
                <div className="font-extrabold text-[var(--ink)] tabular-nums">
                  {trBoard(qBoard, isUrdu)} · {trGrade(qGrade, isUrdu)} · {trSubject(qSubject, isUrdu)}
                  <span className="text-[var(--te)] ms-2">
                    → {quizPoolCount} {t('MCQs ready', 'سوالات تیار')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQFilterBoard(qBoard);
                    setQFilterGrade(qGrade);
                    setQFilterSubject(qSubject);
                  }}
                  className="text-[11px] font-bold text-[var(--co)] bg-transparent border-0 p-0 cursor-pointer hover:underline"
                >
                  {t('Filter list to this quiz →', 'فہرست اس کوئز کے مطابق فلٹر کریں ←')}
                </button>
              </div>
            )}
          </div>

          {tab === 'questions-exams' && (
            <div className="flex flex-wrap gap-2">
              {COMPETITIVE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setEditingQuestionId(null);
                    setQBoard('Competitive Exams');
                    setQGrade('General');
                    setQSubject(preset.subject);
                    setQChapter(preset.chapter);
                    setQFilterBoard('Competitive Exams');
                    setQFilterSubject(preset.subject);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                    qSubject === preset.subject && qChapter === preset.chapter
                      ? 'border-[var(--co)] bg-[var(--surface)] text-[var(--co)]'
                      : 'border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--co)]'
                  }`}
                >
                  {t(preset.en, preset.ur)}
                </button>
              ))}
            </div>
          )}

          {/* Quick All Classes & Subjects Selector for fast record browse/update/edit/delete */}
          <div className="rounded-2xl border border-[var(--ln)] bg-[var(--surface)] p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--mut)]">
                {t(
                  'Quick Filter by Class & Subject (Click any Class or Subject to Add, Update, Edit or Delete)',
                  'جماعت اور مضمون کے مطابق فوری فلٹر (سوال شامل کرنے، ترمیم یا حذف کرنے کے لیے منتخب کریں)'
                )}
              </div>
              {(qFilterGrade || qFilterSubject || qFilterBoard || qFilterSearch) && (
                <button
                  type="button"
                  onClick={() => {
                    setQFilterGrade('');
                    setQFilterSubject('');
                    setQFilterBoard('');
                    setQFilterSearch('');
                    setQFilterSource('all');
                  }}
                  className="text-xs font-bold text-[var(--co)] bg-transparent border-0 p-0 cursor-pointer hover:underline"
                >
                  {t('Show All Classes & Subjects', 'تمام جماعتیں اور مضامین دکھائیں')}
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-[var(--mut)] me-1">
                  {t('Classes:', 'جماعتیں:')}
                </span>
                {(isAdmin ? ALL_GRADES : permittedGrades).map((grade) => {
                  const count = questions.filter((q) => q.grade === grade).length;
                  const active = qFilterGrade === grade;
                  return (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => {
                        const next = active ? '' : grade;
                        setQFilterGrade(next);
                        if (next && !editingQuestionId && availableQGrades.includes(next)) {
                          setQGrade(next);
                        }
                      }}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--co)] bg-[var(--co)] text-white'
                          : 'border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--co)]'
                      }`}
                    >
                      {trGrade(grade, isUrdu)} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-[var(--mut)] me-1">
                  {t('Subjects:', 'مضامین:')}
                </span>
                {SUBJECTS.map((subj) => {
                  const count = questions.filter(
                    (q) =>
                      q.subject === subj.name &&
                      (!qFilterGrade || q.grade === qFilterGrade)
                  ).length;
                  const active = qFilterSubject === subj.name;
                  return (
                    <button
                      key={subj.name}
                      type="button"
                      onClick={() => {
                        const next = active ? '' : subj.name;
                        setQFilterSubject(next);
                        if (next && !editingQuestionId) {
                          setQSubject(next);
                        }
                      }}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--te)] bg-[var(--te)] text-white'
                          : 'border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--te)]'
                      }`}
                    >
                      {trSubject(subj.name, isUrdu)} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Create / Edit Question Form */}
            <form
              ref={questionFormRef}
              onSubmit={handleSaveQuestion}
              className={`bb-panel a lg:col-span-7 p-4 sm:p-5 space-y-2.5 ${
                editingQuestionId ? 'ring-2 ring-[var(--co)]' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
                <div>
                  <h2 className="text-lg font-extrabold m-0">
                    {editingQuestionId
                      ? t('Update Existing Question', 'موجودہ سوال اپڈیٹ کریں')
                      : tab === 'questions-quiz'
                      ? t('Add Question to Quiz Pool', 'کوئز پول میں سوال شامل کریں')
                      : tab === 'questions-exams'
                      ? t('Add CSS / NCCIA Exam Question', 'CSS / NCCIA امتحانی سوال شامل کریں')
                      : t('Enter New MCQ & Answers', 'نیا MCQ اور جوابی آپشنز درج کریں')}
                  </h2>
                  {editingQuestionId && (
                    <p className="text-xs font-bold text-[var(--co)] m-0 mt-0.5">
                      {t(
                        'Editing saved Firestore question — make changes below and click Update Question.',
                        'محفوظ سوال میں ترمیم ہو رہی ہے — تبدیلی کر کے "سوال اپڈیٹ کریں" دبائیں۔'
                      )}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {editingQuestionId && (
                    <button
                      type="button"
                      onClick={() => resetQuestionEditor(true)}
                      className="bb-btn gh sm"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{t('Cancel Edit', 'ترمیم منسوخ')}</span>
                    </button>
                  )}
                  {!isAdmin && (
                    <span className="text-xs font-bold text-[var(--te)]">
                      {t('Scope:', 'دائرہ کار:')}{' '}
                      {permittedGrades.length
                        ? permittedGrades.map((g) => trGrade(g, isUrdu)).join(' · ')
                        : t('Unassigned', 'غیر تفویض کردہ')}
                    </span>
                  )}
                </div>
              </div>

              {!isAdmin && permittedGrades.length === 0 && (
                <div className="p-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs font-semibold text-rose-500">
                  {t(
                    'Your teacher account does not have any Standard / Grade assigned yet. Ask the Admin to assign standards in Profile & Language.',
                    'آپ کے ٹیچر اکاؤنٹ کو ابھی کوئی جماعت تفویض نہیں ہوئی۔ ایڈمن سے پروفائل اور زبان سیکشن میں جماعتیں مقرر کروائیں۔'
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Board / Exam Section', 'تعلیمی بورڈ / امتحان')}
                  </label>
                  <select
                    value={qBoard}
                    disabled={tab === 'questions-exams'}
                    onChange={(e) => {
                      const nextBoard = e.target.value;
                      setQBoard(nextBoard);
                      const boardGrades = getGradesForBoard(nextBoard);
                      const nextAllowed = isAdmin
                        ? boardGrades
                        : permittedGrades.filter((g) => boardGrades.includes(g));
                      const targetPool = nextAllowed.length > 0 ? nextAllowed : permittedGrades;
                      if (targetPool.length > 0 && !targetPool.includes(qGrade)) {
                        setQGrade(targetPool[0]);
                      }
                    }}
                    className="bb-input bb-input-sm h-9"
                  >
                    {BOARDS.filter((b) => permittedBoards.includes(b.name)).map((b) => (
                      <option key={b.name} value={b.name}>
                        {trBoard(b.name, isUrdu)} ({b.shortName})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Standard / Grade', 'جماعت / کلاس')}
                  </label>
                  <select
                    value={qGrade}
                    onChange={(e) => setQGrade(e.target.value)}
                    disabled={availableQGrades.length === 0}
                    className="bb-input bb-input-sm h-9"
                  >
                    {availableQGrades.length === 0 ? (
                      <option value="">{t('No standard assigned', 'کوئی جماعت تفویض نہیں')}</option>
                    ) : (
                      availableQGrades.map((g) => (
                        <option key={g} value={g}>
                          {trGrade(g, isUrdu)}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Subject', 'مضمون')}
                  </label>
                  <select
                    value={qSubject}
                    onChange={(e) => setQSubject(e.target.value)}
                    className="bb-input bb-input-sm h-9"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.name} value={s.name}>
                        {trSubject(s.name, isUrdu)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Difficulty', 'سطح')}
                  </label>
                  <select
                    value={qDifficulty}
                    onChange={(e) => setQDifficulty(e.target.value as Difficulty)}
                    className="bb-input bb-input-sm h-9"
                  >
                    <option value="Easy">{t('Easy', 'آسان')}</option>
                    <option value="Medium">{t('Medium', 'درمیانہ')}</option>
                    <option value="Hard">{t('Hard', 'مشکل')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Language', 'زبان')}
                  </label>
                  <select
                    value={qLanguage}
                    onChange={(e) => setQLanguage(e.target.value as QuestionLanguage)}
                    className="bb-input bb-input-sm h-9"
                  >
                    <option value="English">{t('English', 'انگریزی')}</option>
                    <option value="Urdu">{t('Urdu', 'اردو')}</option>
                    <option value="Bilingual">{t('Bilingual', 'دو لسانی')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Marks', 'نمبر')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={qMarks}
                    onChange={(e) => setQMarks(Number(e.target.value))}
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Chapter / Topic / Quiz Tag (optional)', 'باب / موضوع / کوئز ٹیگ (اختیاری)')}
                  </label>
                  <input
                    type="text"
                    list="chapter-suggestions"
                    value={qChapter}
                    onChange={(e) => setQChapter(e.target.value)}
                    placeholder={t('e.g. Kinematics & Vectors', 'مثلاً کائنی میٹکس اور ویکٹرز')}
                    className="bb-input bb-input-sm h-9"
                  />
                  <datalist id="chapter-suggestions">
                    {(CHAPTERS_BY_SUBJECT[qSubject] || []).map((ch) => (
                      <option key={ch} value={ch} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Urdu Question Text (optional bilingual)', 'اردو سوال کا متن (اختیاری دو لسانی)')}
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={qUrduText}
                    onChange={(e) => setQUrduText(e.target.value)}
                    placeholder="اردو سوال (اختیاری)"
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Question', 'سوال')}
                </label>
                <textarea
                  rows={3}
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  placeholder={t('Type your question here...', 'اپنا سوال یہاں لکھیں...')}
                  className="bb-input bb-input-sm text-xs resize-y"
                />
              </div>

              {/* 5 Answer Checkboxes + Enable Counter */}
              <div className="p-2.5 sm:p-3 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--ink)]">
                      {t(
                        `Answer Options (${enabledCount} of 5 Enabled)`,
                        `جوابی آپشنز (5 میں سے ${enabledCount} فعال)`
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--mut)]">
                      {t(
                        'Select how many answer options are enabled (2–5), then tick the correct answer(s).',
                        'منتخب کریں کہ کتنے جوابی آپشنز فعال ہوں گے (2–5)، پھر درست جواب پر ٹک لگائیں۔'
                      )}
                    </div>
                  </div>
                  <div className="inline-flex p-0.5 rounded-lg" style={{ background: 'var(--track)' }}>
                    {[2, 3, 4, 5].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setEnabledOptionsCount(cnt)}
                        className={`px-2.5 py-0.5 rounded-md text-xs font-bold cursor-pointer border-0 tabular-nums ${
                          enabledCount === cnt
                            ? 'bg-[var(--surface)] text-[var(--co)]'
                            : 'bg-transparent text-[var(--mut)]'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  {answerSlots.map((slot, idx) => (
                    <div
                      key={idx}
                      className={`p-2 rounded-xl border transition-opacity flex flex-wrap sm:flex-nowrap items-center gap-2 ${
                        slot.enabled
                          ? 'border-[var(--ln)] bg-[var(--surface)] opacity-100'
                          : 'border-dashed border-[var(--ln)] bg-transparent opacity-50'
                      }`}
                    >
                      <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0">
                        <input
                          type="checkbox"
                          checked={slot.enabled}
                          onChange={(e) => toggleSlotEnabled(idx, e.target.checked)}
                          className="w-3.5 h-3.5 accent-[var(--sk)]"
                        />
                        <span>
                          {t(
                            `Enable ${String.fromCharCode(65 + idx)}`,
                            `فعال ${String.fromCharCode(65 + idx)}`
                          )}
                        </span>
                      </label>

                      <input
                        type="text"
                        disabled={!slot.enabled}
                        value={slot.text}
                        onChange={(e) =>
                          setAnswerSlots((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, text: e.target.value } : s))
                          )
                        }
                        placeholder={
                          slot.enabled
                            ? t(
                                `Enter Option ${String.fromCharCode(65 + idx)}`,
                                `آپشن ${String.fromCharCode(65 + idx)} درج کریں`
                              )
                            : t(
                                `Option ${String.fromCharCode(65 + idx)} disabled`,
                                `آپشن ${String.fromCharCode(65 + idx)} غیر فعال`
                              )
                        }
                        className="bb-input bb-input-sm h-8 text-xs flex-1 min-w-[160px]"
                      />

                      <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0">
                        <input
                          type="checkbox"
                          disabled={!slot.enabled}
                          checked={slot.isCorrect}
                          onChange={(e) =>
                            setAnswerSlots((prev) =>
                              prev.map((s, i) =>
                                i === idx ? { ...s, isCorrect: e.target.checked } : s
                              )
                            )
                          }
                          className="w-4 h-4 accent-[var(--ok)]"
                        />
                        <span className={slot.isCorrect ? 'text-emerald-500' : 'text-[var(--mut)]'}>
                          {t('Correct', 'درست')}
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Detailed Explanation (optional)', 'تفصیلی وضاحت (اختیاری)')}
                  </label>
                  <textarea
                    rows={2}
                    value={qExplanation}
                    onChange={(e) => setQExplanation(e.target.value)}
                    placeholder={t(
                      'Explain why the marked answer(s) are correct...',
                      'وضاحت کریں کہ منتخب جواب کیوں درست ہے...'
                    )}
                    className="bb-input bb-input-sm text-xs resize-y"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Urdu Explanation (optional)', 'اردو وضاحت (اختیاری)')}
                  </label>
                  <textarea
                    rows={2}
                    dir="rtl"
                    value={qUrduExplanation}
                    onChange={(e) => setQUrduExplanation(e.target.value)}
                    placeholder="اردو وضاحت (اختیاری)"
                    className="bb-input bb-input-sm text-xs resize-y"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={qPublished}
                    onChange={(e) => setQPublished(e.target.checked)}
                    className="w-4 h-4 accent-[var(--te)]"
                  />
                  <span>
                    {t(
                      'Published (visible immediately in MCQs Bank, Online Quiz & Daily Challenge)',
                      'شائع شدہ (MCQs بینک، آن لائن کوئز اور ڈیلی چیلنج میں فوری دستیاب)'
                    )}
                  </span>
                </label>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={qSaving || (!isAdmin && permittedGrades.length === 0)}
                    className="bb-btn sm"
                  >
                    {editingQuestionId ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    <span>
                      {qSaving
                        ? t('Saving...', 'محفوظ ہو رہا ہے...')
                        : editingQuestionId
                        ? t('Update Question', 'سوال اپڈیٹ کریں')
                        : t('Save Question & Answers', 'سوال اور جوابات محفوظ کریں')}
                    </span>
                  </button>
                  {editingQuestionId && (
                    <button
                      type="button"
                      onClick={() => resetQuestionEditor(true)}
                      className="bb-btn gh sm"
                    >
                      {t('Create New Instead', 'نیا سوال بنائیں')}
                    </button>
                  )}
                </div>
              </div>

              {qError && <p className="text-xs font-bold text-rose-500 m-0">{qError}</p>}
              {qMsg && <p className="text-xs font-bold text-emerald-500 m-0">{qMsg}</p>}
            </form>

            {/* Right: Searchable, Filterable Question Bank Manager with Edit & Clone */}
            <div className="bb-panel a lg:col-span-5 p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
                <h2 className="text-lg font-extrabold m-0">
                  {t(
                    `Manage & Update (${filteredQuestions.length})`,
                    `سوالات کی فہرست و ترمیم (${filteredQuestions.length})`
                  )}
                </h2>
                {(qFilterSearch || qFilterBoard || qFilterGrade || qFilterSubject || qFilterSource !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setQFilterSearch('');
                      if (tab !== 'questions-exams') setQFilterBoard('');
                      setQFilterGrade('');
                      setQFilterSubject('');
                      setQFilterSource('all');
                    }}
                    className="text-xs font-bold text-[var(--co)] bg-transparent border-0 cursor-pointer p-0"
                  >
                    {t('Reset Filters', 'فلٹر صاف کریں')}
                  </button>
                )}
              </div>

              {/* Search & Filter Controls */}
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--mut)] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={qFilterSearch}
                    onChange={(e) => setQFilterSearch(e.target.value)}
                    placeholder={t('Search questions, chapters, options...', 'سوال، باب یا آپشن تلاش کریں...')}
                    className="bb-input bb-input-sm bb-has-icon h-8 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {tab !== 'questions-exams' && (
                    <select
                      value={qFilterBoard}
                      onChange={(e) => setQFilterBoard(e.target.value)}
                      className="bb-input bb-input-sm h-8 text-xs"
                    >
                      <option value="">{t('All Boards', 'تمام بورڈز')}</option>
                      {BOARDS.map((b) => (
                        <option key={b.name} value={b.name}>
                          {trBoard(b.name, isUrdu)}
                        </option>
                      ))}
                    </select>
                  )}
                  <select
                    value={qFilterGrade}
                    onChange={(e) => setQFilterGrade(e.target.value)}
                    className="bb-input bb-input-sm h-8 text-xs"
                  >
                    <option value="">{t('All Grades', 'تمام جماعتیں')}</option>
                    {ALL_GRADES.map((g) => (
                      <option key={g} value={g}>
                        {trGrade(g, isUrdu)}
                      </option>
                    ))}
                  </select>
                  <select
                    value={qFilterSubject}
                    onChange={(e) => setQFilterSubject(e.target.value)}
                    className="bb-input bb-input-sm h-8 text-xs"
                  >
                    <option value="">{t('All Subjects', 'تمام مضامین')}</option>
                    {SUBJECTS.map((s) => (
                      <option key={s.name} value={s.name}>
                        {trSubject(s.name, isUrdu)}
                      </option>
                    ))}
                  </select>
                  <select
                    value={qFilterSource}
                    onChange={(e) =>
                      setQFilterSource(e.target.value as 'all' | 'live' | 'draft' | 'seed')
                    }
                    className="bb-input bb-input-sm h-8 text-xs"
                  >
                    <option value="all">{t('All Questions', 'تمام سوالات')}</option>
                    <option value="live">{t('Saved (Editable)', 'محفوظ شدہ (قابلِ ترمیم)')}</option>
                    <option value="draft">{t('Drafts Only', 'صرف ڈرافٹ')}</option>
                    <option value="seed">{t('Built-in Samples', 'بنیادی نمونہ سوالات')}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2 max-h-[620px] overflow-y-auto pe-1">
                {filteredQuestions.length === 0 ? (
                  <p className="text-xs text-[var(--mut)] py-6 text-center m-0">
                    {t(
                      'No questions match these filters yet. Use the form to add one.',
                      'ان فلٹرز کے مطابق کوئی سوال نہیں ملا۔ نیا سوال شامل کرنے کے لیے فارم استعمال کریں۔'
                    )}
                  </p>
                ) : (
                  <>
                    {filteredQuestions.slice(0, qListLimit).map((q) => {
                      const isSeed = q.id.startsWith('seed_');
                      const isBeingEdited = editingQuestionId === q.id;
                      const correctList = q.options
                        .filter((o) => o.isCorrect)
                        .map((o) => o.text)
                        .join(', ');
                      return (
                        <div
                          key={q.id}
                          className={`p-2.5 rounded-xl border bg-[var(--surface-alt)] space-y-1.5 ${
                            isBeingEdited ? 'border-[var(--co)]' : 'border-[var(--ln)]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-0.5 min-w-0 flex-1">
                              <div className="text-[11px] text-[var(--mut)] font-semibold">
                                <span className="text-[var(--co)] font-bold">
                                  {trBoard(q.board, isUrdu)}
                                </span>{' '}
                                · {trGrade(q.grade, isUrdu)} · {trSubject(q.subject, isUrdu)} ·{' '}
                                {trDifficulty(q.difficulty, isUrdu)} · {q.options.length}{' '}
                                {t('opts', 'آپشنز')} ·{' '}
                                {isSeed
                                  ? t('Sample', 'نمونہ')
                                  : q.isPublished
                                  ? t('Published', 'شائع شدہ')
                                  : t('Draft', 'ڈرافٹ')}
                              </div>
                              <div className="font-bold text-sm leading-snug" dir="auto">
                                {isUrdu && q.urduQuestionText ? q.urduQuestionText : q.questionText}
                              </div>
                              {correctList && (
                                <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold truncate" dir="auto">
                                  ✓ {correctList}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-[var(--ln)]">
                            {!isSeed ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => loadQuestionIntoForm(q, false)}
                                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3 text-[var(--co)]" />
                                  <span>{t('Edit', 'ترمیم')}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => loadQuestionIntoForm(q, true)}
                                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--mut)] hover:text-[var(--ink)] cursor-pointer"
                                >
                                  <Copy className="w-3 h-3" />
                                  <span>{t('Clone', 'نقل')}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingQuestionId === q.id) resetQuestionEditor(true);
                                    deleteQuestion(q.id);
                                  }}
                                  aria-label={t('Delete question', 'سوال حذف کریں')}
                                  className="ms-auto inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>{t('Delete', 'حذف')}</span>
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => loadQuestionIntoForm(q, true)}
                                className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--te)] hover:border-[var(--te)] cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                                <span>{t('Customize Copy', 'کاپی بنا کر ترمیم کریں')}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {filteredQuestions.length > qListLimit && (
                      <div className="pt-2 text-center">
                        <button
                          type="button"
                          onClick={() => setQListLimit((prev) => prev + 50)}
                          className="bb-btn gh sm"
                        >
                          {t(
                            `Show more (${filteredQuestions.length - qListLimit} remaining)`,
                            `مزید دکھائیں (باقی ${filteredQuestions.length - qListLimit})`
                          )}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB: PAST PAPERS & CLASS PAPERS (CREATE, MULTI-SECTION & UPDATE)
         ===================================================================== */}
      {tab === 'papers' && (
        <div className="space-y-4">
          {/* Quick Paper Type Presets */}
          <div className="rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-sm font-extrabold">
                <FileText className="w-4 h-4 text-[var(--co)]" />
                <span>
                  {t(
                    'Past Papers, Model Papers, Guess Papers & Syllabus Guides',
                    'پرانے پرچے، ماڈل پیپرز، گیس پیپرز اور نصاب گائیڈز'
                  )}
                </span>
              </div>
              <p className="text-xs text-[var(--mut)] m-0">
                {t(
                  'Published Past Papers appear on the Past Papers pages, Board/Class hubs, and CSS/NCCIA Prep.',
                  'شائع شدہ پرانے پرچے پاسٹ پیپرز، بورڈ/جماعت اور CSS/NCCIA تیاری کے صفحات پر خودکار ظاہر ہوتے ہیں۔'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['Past Paper', 'Model Paper', 'Guess Paper', 'Syllabus Guide'] as PaperType[]).map(
                (pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => applyPaperPreset(pt, false)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      pType === pt && pBoard !== 'Competitive Exams'
                        ? 'border-[var(--co)] bg-[var(--surface)] text-[var(--co)]'
                        : 'border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)]'
                    }`}
                  >
                    + {trPaperType(pt, isUrdu)}
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => applyPaperPreset('Past Paper', true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  pBoard === 'Competitive Exams'
                    ? 'border-[var(--te)] bg-[var(--surface)] text-[var(--te)]'
                    : 'border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)]'
                }`}
              >
                + {t('CSS / NCCIA Past Paper', 'CSS / NCCIA پرانا پرچہ')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              ref={paperFormRef}
              onSubmit={handleSavePaper}
              className={`bb-panel a lg:col-span-6 p-4 sm:p-5 space-y-2.5 ${
                editingPaperId ? 'ring-2 ring-[var(--co)]' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
                <h2 className="text-lg font-extrabold m-0">
                  {editingPaperId
                    ? t('Update Class / Past Paper', 'پرچہ اپڈیٹ کریں')
                    : t('Publish New Past / Class Paper', 'نیا پرانا یا کلاس پیپر شائع کریں')}
                </h2>
                {editingPaperId && (
                  <button type="button" onClick={resetPaperEditor} className="bb-btn gh sm">
                    <X className="w-3.5 h-3.5" />
                    <span>{t('Cancel Edit', 'ترمیم منسوخ')}</span>
                  </button>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Paper Title', 'پرچے کا عنوان')}
                </label>
                <input
                  type="text"
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  placeholder={t(
                    'e.g. BSEK Grade 10 Physics Past Paper (2025) or CSS MPT Past Paper',
                    'مثلاً سندھ بورڈ جماعت دہم فزکس پرانا پرچہ 2025'
                  )}
                  className="bb-input bb-input-sm h-9"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Paper Series', 'پیپر سیریز')}
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) => {
                      const nextCat = e.target.value as PaperCategory;
                      setPCategory(nextCat);
                      const nextBoard =
                        nextCat !== 'Standard / Board Papers' && pBoard === 'Sindh Board'
                          ? 'O & A Level'
                          : pBoard;
                      if (nextBoard !== pBoard) {
                        setPBoard(nextBoard);
                      }
                      const nextGrades = getGradesForPaperCategory(nextBoard, nextCat);
                      if (!nextGrades.includes(pGrade)) {
                        setPGrade(nextGrades[0] || 'AS & A Level');
                      }
                    }}
                    className="bb-input bb-input-sm h-9"
                  >
                    {PAPER_CATEGORY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {trPaperCategory(c.label, isUrdu)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Board', 'بورڈ')}
                  </label>
                  <select
                    value={pBoard}
                    onChange={(e) => {
                      const nextBoard = e.target.value;
                      setPBoard(nextBoard);
                      const nextGrades = getGradesForPaperCategory(nextBoard, pCategory);
                      if (!nextGrades.includes(pGrade)) {
                        setPGrade(nextGrades[0] || 'General');
                      }
                    }}
                    className="bb-input bb-input-sm h-9"
                  >
                    {BOARDS.map((b) => (
                      <option key={b.name} value={b.name}>
                        {trBoard(b.name, isUrdu)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Grade', 'جماعت')}
                  </label>
                  <select
                    value={pGrade}
                    onChange={(e) => setPGrade(e.target.value)}
                    className="bb-input bb-input-sm h-9"
                  >
                    {availablePGrades.map((g) => (
                      <option key={g} value={g}>
                        {trGrade(g, isUrdu)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Subject', 'مضمون')}
                  </label>
                  <select
                    value={pSubject}
                    onChange={(e) => setPSubject(e.target.value)}
                    className="bb-input bb-input-sm h-9"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.name} value={s.name}>
                        {trSubject(s.name, isUrdu)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Year', 'سال')}
                  </label>
                  <input
                    type="text"
                    value={pYear}
                    onChange={(e) => setPYear(e.target.value)}
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Paper Type', 'قسم')}
                  </label>
                  <select
                    value={pType}
                    onChange={(e) => setPType(e.target.value as PaperType)}
                    className="bb-input bb-input-sm h-9"
                  >
                    <option value="Past Paper">{trPaperType('Past Paper', isUrdu)}</option>
                    <option value="Model Paper">{trPaperType('Model Paper', isUrdu)}</option>
                    <option value="Guess Paper">{trPaperType('Guess Paper', isUrdu)}</option>
                    <option value="Syllabus Guide">{trPaperType('Syllabus Guide', isUrdu)}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Mins', 'منٹ')}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={360}
                    value={pDuration}
                    onChange={(e) => setPDuration(Number(e.target.value))}
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Marks', 'نمبر')}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={500}
                    value={pTotalMarks}
                    onChange={(e) => setPTotalMarks(Number(e.target.value))}
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
              </div>

              {/* Multi-section paper builder */}
              <div className="space-y-2 pt-0.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--mut)]">
                    {t(`Paper Sections (${pSections.length})`, `پرچے کے حصے (${pSections.length})`)}
                  </span>
                  {pSections.length < 10 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPSections((prev) => [
                          ...prev,
                          {
                            heading: `Section ${String.fromCharCode(65 + prev.length)}`,
                            instructions: 'Attempt as directed.',
                            itemsRaw: '',
                          },
                        ])
                      }
                      className="text-xs font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer p-0"
                    >
                      + {t('Add Section', 'نیا سیکشن شامل کریں')}
                    </button>
                  )}
                </div>

                {pSections.map((sec, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-[var(--co)]">
                        {t(`Section ${idx + 1}`, `سیکشن ${idx + 1}`)}
                      </span>
                      {pSections.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPSections((prev) => prev.filter((_, sIdx) => sIdx !== idx))
                          }
                          className="text-[11px] font-bold text-rose-500 bg-transparent border-0 cursor-pointer p-0"
                        >
                          {t('Remove', 'ہٹائیں')}
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={sec.heading}
                        onChange={(e) =>
                          setPSections((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, heading: e.target.value } : s))
                          )
                        }
                        placeholder={t('Section Heading', 'سیکشن کا عنوان')}
                        className="bb-input bb-input-sm h-8 text-xs"
                      />
                      <input
                        type="text"
                        value={sec.instructions}
                        onChange={(e) =>
                          setPSections((prev) =>
                            prev.map((s, i) =>
                              i === idx ? { ...s, instructions: e.target.value } : s
                            )
                          )
                        }
                        placeholder={t('Instructions', 'ہدایات')}
                        className="bb-input bb-input-sm h-8 text-xs"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={sec.itemsRaw}
                      onChange={(e) =>
                        setPSections((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, itemsRaw: e.target.value } : s))
                        )
                      }
                      placeholder={t(
                        'Questions / Topics (one per line)...',
                        'سوالات / موضوعات (فی سطر ایک)...'
                      )}
                      className="bb-input bb-input-sm text-xs resize-y"
                    />
                  </div>
                ))}
              </div>

              {/* Upload Question Paper File */}
              <div className="p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <FileUp className="w-3.5 h-3.5 text-[var(--co)] shrink-0" />
                    <span>
                      {t(
                        'Question Paper File (PDF, Word, Image — max 10 MB)',
                        'سوالنامہ فائل (PDF، Word یا تصویر — زیادہ سے زیادہ 10 MB)'
                      )}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => paperFileInputRef.current?.click()}
                    disabled={pUploading || pSaving}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold bg-[var(--te)] text-white border-0 cursor-pointer hover:opacity-90 disabled:opacity-60"
                  >
                    <FileUp className="w-3.5 h-3.5" />
                    <span>
                      {pUploading
                        ? t('Uploading...', 'اپ لوڈ ہو رہا ہے...')
                        : pFileName
                        ? t('Change File', 'فائل تبدیل کریں')
                        : t('Upload File', 'فائل اپ لوڈ کریں')}
                    </span>
                  </button>
                </div>

                <input
                  ref={paperFileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp"
                  onChange={handlePaperFileUpload}
                  disabled={pUploading}
                  className="hidden"
                />

                {pFileName && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--ln)] text-xs font-bold">
                    <a
                      href={pFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-emerald-500 no-underline hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate max-w-[260px]">{pFileName}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setPFileUrl('');
                        setPFileName('');
                        if (paperFileInputRef.current) {
                          paperFileInputRef.current.value = '';
                        }
                      }}
                      className="text-rose-500 bg-transparent border-0 cursor-pointer text-xs font-bold p-0"
                    >
                      {t('Remove file', 'فائل ہٹائیں')}
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pPublished}
                    onChange={(e) => setPPublished(e.target.checked)}
                    className="w-4 h-4 accent-[var(--te)]"
                  />
                  <span>{t('Published on website', 'ویب سائٹ پر شائع کریں')}</span>
                </label>

                <button type="submit" disabled={pSaving || pUploading} className="bb-btn sm">
                  {editingPaperId ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  <span>
                    {pSaving
                      ? t('Saving...', 'محفوظ ہو رہا ہے...')
                      : editingPaperId
                      ? t('Update Paper', 'پرچہ اپڈیٹ کریں')
                      : t('Publish Paper', 'پرچہ شائع کریں')}
                  </span>
                </button>
              </div>

              {pError && <p className="text-xs font-bold text-rose-500 m-0">{pError}</p>}
              {pMsg && <p className="text-xs font-bold text-emerald-500 m-0">{pMsg}</p>}
            </form>

            {/* Right: Filter & Update Published Papers */}
            <div className="bb-panel a lg:col-span-6 p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
                <h2 className="text-lg font-extrabold m-0">
                  {t(
                    `Past & Class Papers (${filteredPapers.length})`,
                    `شائع شدہ پرچے (${filteredPapers.length})`
                  )}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={pFilterSearch}
                  onChange={(e) => setPFilterSearch(e.target.value)}
                  placeholder={t('Search paper title...', 'پرچے کا عنوان تلاش کریں...')}
                  className="bb-input bb-input-sm h-8 text-xs"
                />
                <select
                  value={pFilterCategory}
                  onChange={(e) => setPFilterCategory(e.target.value as PaperCategory | '')}
                  className="bb-input bb-input-sm h-8 text-xs"
                >
                  <option value="">{t('All Paper Series', 'تمام پیپر سیریز')}</option>
                  {PAPER_CATEGORY_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {trPaperCategory(c.label, isUrdu)}
                    </option>
                  ))}
                </select>
                <select
                  value={pFilterBoard}
                  onChange={(e) => setPFilterBoard(e.target.value)}
                  className="bb-input bb-input-sm h-8 text-xs"
                >
                  <option value="">{t('All Boards', 'تمام بورڈز')}</option>
                  {BOARDS.map((b) => (
                    <option key={b.name} value={b.name}>
                      {trBoard(b.name, isUrdu)}
                    </option>
                  ))}
                </select>
                <select
                  value={pFilterType}
                  onChange={(e) => setPFilterType(e.target.value)}
                  className="bb-input bb-input-sm h-8 text-xs"
                >
                  <option value="">{t('All Paper Types', 'تمام اقسام')}</option>
                  <option value="Past Paper">{trPaperType('Past Paper', isUrdu)}</option>
                  <option value="Model Paper">{trPaperType('Model Paper', isUrdu)}</option>
                  <option value="Guess Paper">{trPaperType('Guess Paper', isUrdu)}</option>
                  <option value="Syllabus Guide">{trPaperType('Syllabus Guide', isUrdu)}</option>
                </select>
              </div>

              <div className="space-y-2 max-h-[620px] overflow-y-auto pe-1">
                {filteredPapers.map((p) => {
                  const isSeed = p.id.startsWith('paper_');
                  return (
                    <div
                      key={p.id}
                      className={`p-2.5 rounded-xl border bg-[var(--surface-alt)] space-y-1.5 ${
                        editingPaperId === p.id ? 'border-[var(--co)]' : 'border-[var(--ln)]'
                      }`}
                    >
                      <div>
                        <div className="text-[11px] font-semibold text-[var(--mut)]">
                          {p.paperCategory && p.paperCategory !== 'Standard / Board Papers' && (
                            <>
                              <span className="text-[var(--te)] font-bold">
                                {trPaperCategory(p.paperCategory, isUrdu)}
                              </span>{' '}
                              ·{' '}
                            </>
                          )}
                          <span className="text-[var(--co)] font-bold">
                            {trBoard(p.board, isUrdu)}
                          </span>{' '}
                          · {trGrade(p.grade, isUrdu)} · {trSubject(p.subject, isUrdu)} ·{' '}
                          {trPaperType(p.paperType, isUrdu)} ({p.year}) ·{' '}
                          {isSeed
                            ? t('Sample', 'نمونہ')
                            : p.isPublished
                            ? t('Published', 'شائع شدہ')
                            : t('Draft', 'ڈرافٹ')}
                        </div>
                        <div className="font-bold text-sm mt-0.5 leading-snug" dir="auto">
                          {p.title}
                        </div>
                        {p.fileUrl && (
                          <div className="mt-1">
                            <a
                              href={p.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--te)] no-underline hover:underline"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span>{p.fileName || t('Attached Question Paper', 'منسلک سوالنامہ')}</span>
                            </a>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-[var(--ln)]">
                        {!isSeed ? (
                          <>
                            <button
                              type="button"
                              onClick={() => loadPaperIntoForm(p, false)}
                              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer"
                            >
                              <Pencil className="w-3 h-3 text-[var(--co)]" />
                              <span>{t('Edit', 'ترمیم')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => loadPaperIntoForm(p, true)}
                              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--mut)] cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>{t('Clone', 'نقل')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (editingPaperId === p.id) resetPaperEditor();
                                deleteClassPaper(p.id);
                              }}
                              aria-label={t('Delete paper', 'پیپر حذف کریں')}
                              className="ms-auto inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>{t('Delete', 'حذف')}</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => loadPaperIntoForm(p, true)}
                            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--te)] cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            <span>{t('Customize Copy', 'کاپی بنا کر ترمیم کریں')}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB: STUDY RESOURCES + FIREBASE STORAGE UPLOAD + EDIT
         ===================================================================== */}
      {tab === 'resources' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            ref={resourceFormRef}
            onSubmit={handleSaveStudyResource}
            className={`bb-panel a lg:col-span-6 p-4 sm:p-5 space-y-2.5 ${
              editingResourceId ? 'ring-2 ring-[var(--co)]' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
              <h2 className="text-lg font-extrabold m-0">
                {editingResourceId
                  ? t('Update Study Resource / Notes', 'اسٹڈی نوٹس اپڈیٹ کریں')
                  : t('Publish Study Resource / Notes', 'اسٹڈی نوٹس / مواد شائع کریں')}
              </h2>
              {editingResourceId && (
                <button type="button" onClick={resetResourceEditor} className="bb-btn gh sm">
                  <X className="w-3.5 h-3.5" />
                  <span>{t('Cancel Edit', 'ترمیم منسوخ')}</span>
                </button>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Resource Title', 'مواد کا عنوان')}
              </label>
              <input
                type="text"
                value={rTitle}
                onChange={(e) => setRTitle(e.target.value)}
                placeholder={t(
                  'e.g. FSc Part I Physics Thermodynamics Formula Sheet',
                  'مثلاً ایف ایس سی حصہ اول فزکس فارمولا شیٹ'
                )}
                className="bb-input bb-input-sm h-9"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Board', 'بورڈ')}
                </label>
                <select
                  value={rBoard}
                  onChange={(e) => setRBoard(e.target.value)}
                  className="bb-input bb-input-sm h-9"
                >
                  {BOARDS.map((b) => (
                    <option key={b.name} value={b.name}>
                      {trBoard(b.name, isUrdu)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Grade', 'جماعت')}
                </label>
                <select
                  value={rGrade}
                  onChange={(e) => setRGrade(e.target.value)}
                  className="bb-input bb-input-sm h-9"
                >
                  {getGradesForBoard(rBoard).map((g) => (
                    <option key={g} value={g}>
                      {trGrade(g, isUrdu)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Subject', 'مضمون')}
                </label>
                <select
                  value={rSubject}
                  onChange={(e) => setRSubject(e.target.value)}
                  className="bb-input bb-input-sm h-9"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s.name} value={s.name}>
                      {trSubject(s.name, isUrdu)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Type', 'قسم')}
                </label>
                <select
                  value={rType}
                  onChange={(e) => setRType(e.target.value as ResourceType)}
                  className="bb-input bb-input-sm h-9"
                >
                  <option value="Notes">{trResourceType('Notes', isUrdu)}</option>
                  <option value="Study Guide">{trResourceType('Study Guide', isUrdu)}</option>
                  <option value="Formula Sheet">{trResourceType('Formula Sheet', isUrdu)}</option>
                  <option value="Past Paper">{trResourceType('Past Paper', isUrdu)}</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Language', 'زبان')}
                </label>
                <select
                  value={rLanguage}
                  onChange={(e) => setRLanguage(e.target.value as QuestionLanguage)}
                  className="bb-input bb-input-sm h-9"
                >
                  <option value="English">{t('English', 'انگریزی')}</option>
                  <option value="Urdu">{t('Urdu', 'اردو')}</option>
                  <option value="Bilingual">{t('Bilingual', 'دو لسانی')}</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Chapter (optional)', 'باب (اختیاری)')}
                </label>
                <input
                  type="text"
                  value={rChapter}
                  onChange={(e) => setRChapter(e.target.value)}
                  placeholder={t('Chapter name', 'باب کا نام')}
                  className="bb-input bb-input-sm h-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Notes / Study Content', 'نوٹس / تعلیمی مواد')}
              </label>
              <textarea
                rows={3}
                value={rContent}
                onChange={(e) => setRContent(e.target.value)}
                placeholder={t(
                  'Write concise notes, definitions, formulas, or exam tips...',
                  'مختصر نوٹس، تعریفیں، فارمولے یا امتحانی نکات لکھیں...'
                )}
                className="bb-input bb-input-sm text-xs resize-y"
              />
            </div>

            <div className="p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <FileUp className="w-3.5 h-3.5 text-[var(--co)] shrink-0" />
                  <span>
                    {t(
                      'Optional PDF / Document Attachment (max 10 MB)',
                      'اختیاری PDF / دستاویز منسلک کریں (زیادہ سے زیادہ 10 MB)'
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => resourceFileInputRef.current?.click()}
                  disabled={rUploading || rSaving}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold bg-[var(--te)] text-white border-0 cursor-pointer hover:opacity-90 disabled:opacity-60"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  <span>
                    {rUploading
                      ? t('Uploading...', 'اپ لوڈ ہو رہا ہے...')
                      : rFileName
                      ? t('Change File', 'فائل تبدیل کریں')
                      : t('Upload File', 'فائل اپ لوڈ کریں')}
                  </span>
                </button>
              </div>

              <input
                ref={resourceFileInputRef}
                type="file"
                accept=".pdf,.txt,.png,.jpg,.jpeg,.webp"
                onChange={handleResourceUpload}
                disabled={rUploading}
                className="hidden"
              />

              {rFileName && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--ln)] text-xs font-bold">
                  {rFileUrl ? (
                    <a
                      href={rFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-emerald-500 no-underline hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate max-w-[260px]">{rFileName}</span>
                    </a>
                  ) : (
                    <span className="text-emerald-500 truncate max-w-[260px]">{rFileName}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setRFileUrl('');
                      setRFileName('');
                      if (resourceFileInputRef.current) {
                        resourceFileInputRef.current.value = '';
                      }
                    }}
                    className="text-rose-500 bg-transparent border-0 cursor-pointer text-xs font-bold p-0"
                  >
                    {t('Remove file', 'فائل ہٹائیں')}
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={rPublished}
                  onChange={(e) => setRPublished(e.target.checked)}
                  className="w-4 h-4 accent-[var(--te)]"
                />
                <span>{t('Published on website', 'ویب سائٹ پر شائع کریں')}</span>
              </label>

              <button type="submit" disabled={rSaving || rUploading} className="bb-btn sm">
                {editingResourceId ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span>
                  {rSaving
                    ? t('Saving...', 'محفوظ ہو رہا ہے...')
                    : editingResourceId
                    ? t('Update Study Resource', 'اسٹڈی نوٹس اپڈیٹ کریں')
                    : t('Publish Study Resource', 'اسٹڈی نوٹس شائع کریں')}
                </span>
              </button>
            </div>

            {rMsg && <p className="text-xs font-bold text-[var(--te)] m-0">{rMsg}</p>}
          </form>

          <div className="bb-panel a lg:col-span-6 p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
              <h2 className="text-lg font-extrabold m-0">
                {t(`Study Resources (${filteredResources.length})`, `اسٹڈی نوٹس (${filteredResources.length})`)}
              </h2>
            </div>
            <input
              type="text"
              value={rFilterSearch}
              onChange={(e) => setRFilterSearch(e.target.value)}
              placeholder={t('Search study resources...', 'اسٹڈی نوٹس تلاش کریں...')}
              className="bb-input bb-input-sm h-8 text-xs"
            />
            <div className="space-y-2 max-h-[620px] overflow-y-auto pe-1">
              {filteredResources.map((r) => {
                const isSeed = r.id.startsWith('res_');
                return (
                  <div
                    key={r.id}
                    className={`p-2.5 rounded-xl border bg-[var(--surface-alt)] space-y-1.5 ${
                      editingResourceId === r.id ? 'border-[var(--co)]' : 'border-[var(--ln)]'
                    }`}
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-[var(--mut)]">
                        <span className="text-[var(--co)] font-bold">
                          {trResourceType(r.resourceType, isUrdu)}
                        </span>{' '}
                        · {trBoard(r.board, isUrdu)} · {trGrade(r.grade, isUrdu)} ·{' '}
                        {trSubject(r.subject, isUrdu)}
                      </div>
                      <div className="font-bold text-sm mt-0.5 leading-snug" dir="auto">
                        {r.title}
                      </div>
                      {r.fileUrl && (
                        <div className="mt-1">
                          <a
                            href={r.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--te)] no-underline hover:underline"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span>{r.fileName || t('Attached Resource File', 'منسلک دستاویز')}</span>
                          </a>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-[var(--ln)]">
                      {!isSeed ? (
                        <>
                          <button
                            type="button"
                            onClick={() => loadResourceIntoForm(r, false)}
                            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer"
                          >
                            <Pencil className="w-3 h-3 text-[var(--co)]" />
                            <span>{t('Edit', 'ترمیم')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => loadResourceIntoForm(r, true)}
                            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--mut)] cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            <span>{t('Clone', 'نقل')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (editingResourceId === r.id) resetResourceEditor();
                              deleteStudyResource(r.id);
                            }}
                            aria-label={t('Delete study resource', 'اسٹڈی نوٹس حذف کریں')}
                            className="ms-auto inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>{t('Delete', 'حذف')}</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => loadResourceIntoForm(r, true)}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--te)] cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{t('Customize Copy', 'کاپی بنا کر ترمیم کریں')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB: BLOG & WHAT'S NEW (CREATE & UPDATE)
         ===================================================================== */}
      {tab === 'blog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            ref={blogFormRef}
            onSubmit={handleSaveBlogPost}
            className={`bb-panel a lg:col-span-6 p-4 sm:p-5 space-y-2.5 ${
              editingBlogId ? 'ring-2 ring-[var(--co)]' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
              <div className="flex items-center gap-2">
                <Newspaper className="w-4 h-4 text-[var(--co)] shrink-0" />
                <h2 className="text-lg font-extrabold m-0">
                  {editingBlogId
                    ? t('Update Educational Article', 'تعلیمی مضمون اپڈیٹ کریں')
                    : t('Publish Educational Article', 'تعلیمی مضمون شائع کریں')}
                </h2>
              </div>
              {editingBlogId && (
                <button type="button" onClick={resetBlogEditor} className="bb-btn gh sm">
                  <X className="w-3.5 h-3.5" />
                  <span>{t('Cancel Edit', 'ترمیم منسوخ')}</span>
                </button>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Article Title', 'مضمون کا عنوان')}
              </label>
              <input
                type="text"
                value={bTitle}
                onChange={(e) => setBTitle(e.target.value)}
                placeholder={t(
                  'e.g. Federal Board 2026 Mathematics Paper Pattern Tips',
                  'مثلاً فیڈرل بورڈ 2026 ریاضی پیپر پیٹرن گائیڈ'
                )}
                className="bb-input bb-input-sm h-9"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Category', 'زمرہ')}
                </label>
                <select
                  value={bCategory}
                  onChange={(e) => setBCategory(e.target.value as BlogCategory)}
                  className="bb-input bb-input-sm h-9"
                >
                  <option value="Study Guide">{trBlogCategory('Study Guide', isUrdu)}</option>
                  <option value="Exam Alert">{trBlogCategory('Exam Alert', isUrdu)}</option>
                  <option value="Syllabus Update">{trBlogCategory('Syllabus Update', isUrdu)}</option>
                  <option value="Success Tips">{trBlogCategory('Success Tips', isUrdu)}</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                  {t('Language', 'زبان')}
                </label>
                <select
                  value={bLanguage}
                  onChange={(e) => setBLanguage(e.target.value as QuestionLanguage)}
                  className="bb-input bb-input-sm h-9"
                >
                  <option value="English">{t('English', 'انگریزی')}</option>
                  <option value="Urdu">{t('Urdu', 'اردو')}</option>
                  <option value="Bilingual">{t('Bilingual', 'دو لسانی')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Summary', 'خلاصہ')}
              </label>
              <input
                type="text"
                value={bSummary}
                onChange={(e) => setBSummary(e.target.value)}
                placeholder={t('Short 1–2 sentence preview...', '1 سے 2 جملوں کا مختصر تعارف...')}
                className="bb-input bb-input-sm h-9"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                {t('Full Article Body', 'مکمل مضمون')}
              </label>
              <textarea
                rows={4}
                value={bContent}
                onChange={(e) => setBContent(e.target.value)}
                placeholder={t(
                  'Write the full educational article or announcement...',
                  'مکمل تعلیمی مضمون یا اعلان یہاں تحریر کریں...'
                )}
                className="bb-input bb-input-sm text-xs resize-y"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={bPublished}
                  onChange={(e) => setBPublished(e.target.checked)}
                  className="w-4 h-4 accent-[var(--te)]"
                />
                <span>{t('Published on website', 'ویب سائٹ پر شائع کریں')}</span>
              </label>

              <button type="submit" disabled={bSaving} className="bb-btn sm">
                {editingBlogId ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span>
                  {bSaving
                    ? t('Saving...', 'محفوظ ہو رہا ہے...')
                    : editingBlogId
                    ? t('Update Article', 'مضمون اپڈیٹ کریں')
                    : t('Publish Article', 'مضمون شائع کریں')}
                </span>
              </button>
            </div>

            {bMsg && <p className="text-xs font-bold text-[var(--te)] m-0">{bMsg}</p>}
          </form>

          <div className="bb-panel a lg:col-span-6 p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
              <h2 className="text-lg font-extrabold m-0">
                {t(`Blog Articles (${filteredBlogPosts.length})`, `بلاگ مضامین (${filteredBlogPosts.length})`)}
              </h2>
            </div>
            <input
              type="text"
              value={bFilterSearch}
              onChange={(e) => setBFilterSearch(e.target.value)}
              placeholder={t('Search blog articles...', 'مضامین تلاش کریں...')}
              className="bb-input bb-input-sm h-8 text-xs"
            />
            <div className="space-y-2 max-h-[620px] overflow-y-auto pe-1">
              {filteredBlogPosts.map((post) => {
                const isSeed = post.id.startsWith('blog_');
                return (
                  <div
                    key={post.id}
                    className={`p-2.5 rounded-xl border bg-[var(--surface-alt)] space-y-1.5 ${
                      editingBlogId === post.id ? 'border-[var(--co)]' : 'border-[var(--ln)]'
                    }`}
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-[var(--mut)]">
                        <span className="text-[var(--co)] font-bold">
                          {trBlogCategory(post.category, isUrdu)}
                        </span>{' '}
                        · {trQuestionLang(post.language, isUrdu)} · {post.authorName}
                      </div>
                      <div className="font-bold text-sm mt-0.5 leading-snug" dir="auto">
                        {post.title}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-[var(--ln)]">
                      {!isSeed ? (
                        <>
                          <button
                            type="button"
                            onClick={() => loadBlogIntoForm(post, false)}
                            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer"
                          >
                            <Pencil className="w-3 h-3 text-[var(--co)]" />
                            <span>{t('Edit', 'ترمیم')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => loadBlogIntoForm(post, true)}
                            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--mut)] cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            <span>{t('Clone', 'نقل')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (editingBlogId === post.id) resetBlogEditor();
                              deleteBlogPost(post.id);
                            }}
                            aria-label={t('Delete blog post', 'بلاگ پوسٹ حذف کریں')}
                            className="ms-auto inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>{t('Delete', 'حذف')}</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => loadBlogIntoForm(post, true)}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--te)] cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{t('Customize Copy', 'کاپی بنا کر ترمیم کریں')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB: MARK ANSWERS & GRADING
         ===================================================================== */}
      {tab === 'grading' && (
        <div className="space-y-4">
          {gradingMsg && (
            <div className="bb-panel p-3 text-xs font-bold text-emerald-500">{gradingMsg}</div>
          )}

          <div className="bb-panel a p-4 sm:p-5 space-y-2.5">
            <div className="pb-2 border-b border-[var(--ln)]">
              <h2 className="text-lg font-extrabold m-0">
                {t(
                  `Student Quiz Submissions (${attempts.length})`,
                  `طلباء کے جمع کردہ کوئز (${attempts.length})`
                )}
              </h2>
            </div>
            {attempts.length === 0 ? (
              <p className="text-xs text-[var(--mut)] m-0">
                {t(
                  'No student quiz submissions recorded yet.',
                  'ابھی تک کسی طالب علم کا کوئز ریکارڈ نہیں ہوا۔'
                )}
              </p>
            ) : (
              <div className="space-y-2">
                {attempts.map((a) => (
                  <div
                    key={a.id}
                    className="p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="text-[11px] text-[var(--mut)] font-semibold">
                        <strong className="text-[var(--ink)]">{a.studentName}</strong> ·{' '}
                        {trBoard(a.board, isUrdu)} · {trSubject(a.subject, isUrdu)} ·{' '}
                        <span className={a.teacherReviewed ? 'text-emerald-500' : 'text-[var(--co)]'}>
                          {a.teacherReviewed
                            ? t('Reviewed', 'چیک شدہ')
                            : t('Pending Review', 'چیکنگ کے منتظر')}
                        </span>
                      </div>
                      <div className="font-bold text-sm leading-snug">{a.title}</div>
                      <div className="text-[11px] text-[var(--mut)] tabular-nums">
                        {t('Score:', 'اسکور:')}{' '}
                        {a.teacherReviewed ? a.teacherMarks : a.autoScore}/{a.maxScore} (
                        {a.percentage}%) · {t('Parent:', 'والدین:')}{' '}
                        <span dir="ltr">{a.parentEmail || t('Not set', 'مقرر نہیں')}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => openGrading(a)}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold bg-[var(--co)] text-white border-0 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t('Mark Answers', 'جوابات چیک کریں')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => exportAttemptReportPdf(a)}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {gradingAttempt && (
            <div className="bb-panel a p-4 sm:p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--ln)]">
                <div>
                  <h3 className="text-lg font-extrabold m-0">
                    {t('Marking:', 'جانچ:')} {gradingAttempt.studentName} — {gradingAttempt.title}
                  </h3>
                  <p className="text-xs text-[var(--mut)] m-0 mt-0.5">
                    {t(
                      'Toggle per-question marks below or set final teacher score & feedback.',
                      'نیچے ہر سوال کے نمبر تبدیل کریں یا حتمی نمبر اور ریمارکس درج کریں۔'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setGradingAttempt(null)}
                  className="bb-btn gh sm"
                >
                  {t('Cancel', 'منسوخ کریں')}
                </button>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pe-1">
                {gradingItems.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-2.5"
                  >
                    <div className="flex-1 min-w-[240px]">
                      <div className="font-bold text-sm" dir="auto">
                        {idx + 1}. {it.questionText}
                      </div>
                      <div className="text-[11px] text-[var(--mut)] mt-0.5">
                        {t('Selected:', 'منتخب:')}{' '}
                        {it.selectedIndices.map((s) => it.options[s]?.text).filter(Boolean).join(', ') ||
                          t('None', 'کوئی نہیں')}{' '}
                        · {t('Correct:', 'درست:')}{' '}
                        {it.correctIndices.map((c) => it.options[c]?.text).filter(Boolean).join(', ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleItemMark(idx)}
                      className={`h-7 px-3 rounded-lg text-xs font-extrabold border-0 cursor-pointer tabular-nums ${
                        it.marksAwarded > 0
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : 'bg-rose-500/20 text-rose-500'
                      }`}
                    >
                      {it.marksAwarded > 0
                        ? `✓ ${it.marksAwarded}/${it.maxMarks}`
                        : `✕ 0/${it.maxMarks}`}
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[var(--ln)]">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t(
                      `Final Teacher Marks (max ${gradingAttempt.maxScore})`,
                      `حتمی نمبر (زیادہ سے زیادہ ${gradingAttempt.maxScore})`
                    )}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={gradingAttempt.maxScore}
                    value={gradingMarks}
                    onChange={(e) => setGradingMarks(Number(e.target.value))}
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-[var(--mut)] mb-1">
                    {t('Teacher Feedback / Remarks', 'استاد کے ریمارکس / تبصرہ')}
                  </label>
                  <input
                    type="text"
                    value={gradingFeedback}
                    onChange={(e) => setGradingFeedback(e.target.value)}
                    placeholder={t(
                      'Great conceptual clarity! Review formula derivation...',
                      'بہترین کارکردگی! فارمولوں کی مشق مزید بہتر بنائیں...'
                    )}
                    className="bb-input bb-input-sm h-9"
                  />
                </div>
              </div>

              {gradingAttempt.parentEmail && (
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyParentNow}
                    onChange={(e) => setNotifyParentNow(e.target.checked)}
                    className="w-4 h-4 accent-[var(--ok)]"
                  />
                  <span>
                    <Mail className="w-3.5 h-3.5 inline me-1 text-[var(--te)]" />
                    {t(
                      `Send parent grade email notification to ${gradingAttempt.parentEmail}`,
                      `والدین کو رزلٹ کی ای میل اطلاع (${gradingAttempt.parentEmail}) پر بھیجیں`
                    )}
                  </span>
                </label>
              )}

              <button
                type="button"
                onClick={saveGrade}
                disabled={gradingSaving}
                className="bb-btn sm"
              >
                {gradingSaving
                  ? t('Saving Grade...', 'محفوظ ہو رہا ہے...')
                  : t(
                      'Post Final Grade & Update Report',
                      'حتمی نمبر محفوظ کریں اور رپورٹ اپڈیٹ کریں'
                    )}
              </button>
            </div>
          )}

          {isAdmin && (
            <div className="bb-panel a p-4 sm:p-5 space-y-2.5">
              <div className="pb-2 border-b border-[var(--ln)]">
                <h2 className="text-lg font-extrabold m-0">
                  {t(
                    `Parent Notification Audit Log (${notifications.length})`,
                    `والدین کو اطلاعات کا ریکارڈ (${notifications.length})`
                  )}
                </h2>
              </div>
              {notifications.length === 0 ? (
                <p className="text-xs text-[var(--mut)] m-0">
                  {t(
                    'No parent grade notifications dispatched yet.',
                    'ابھی تک والدین کو کوئی اطلاع نہیں بھیجی گئی۔'
                  )}
                </p>
              ) : (
                <div className="space-y-2 max-h-[360px] overflow-y-auto pe-1">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] text-xs space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong>{n.studentName}</strong>
                        <span className="font-bold text-[var(--te)]">
                          {n.deliveryStatus === 'sent_smtp'
                            ? t('Delivered via Email', 'ای میل موصول')
                            : n.deliveryStatus === 'logged_no_smtp'
                            ? t('Logged (No SMTP)', 'محفوظ (SMTP دستیاب نہیں)')
                            : t('Failed', 'ناکام')}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--mut)]">
                        {t('To:', 'بنام:')} <span dir="ltr">{n.parentEmail}</span> · {n.quizTitle} ·{' '}
                        {n.scoreText}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          TAB: ADMIN — CONTACT US MESSAGES INBOX
         ===================================================================== */}
      {tab === 'inbox' && isAdmin && (
        <div className="bb-panel a p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center gap-2 pb-2 border-b border-[var(--ln)]">
            <Inbox className="w-4 h-4 text-[var(--co)] shrink-0" />
            <h2 className="text-lg font-extrabold m-0">
              {t(
                `Student Support & Contact Inbox (${contactMessages.length})`,
                `طلباء سپورٹ اور رابطہ ان باکس (${contactMessages.length})`
              )}
            </h2>
          </div>

          {contactMessages.length === 0 ? (
            <p className="text-xs text-[var(--mut)] m-0">
              {t(
                'No student contact messages received yet. Submissions from the Contact Us form appear here automatically.',
                'ابھی تک کوئی پیغام موصول نہیں ہوا۔ رابطہ فارم کے پیغامات خودکار طور پر یہاں ظاہر ہوتے ہیں۔'
              )}
            </p>
          ) : (
            <div className="space-y-2">
              {contactMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-2.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="space-y-0.5 flex-1 min-w-[240px]">
                    <div className="text-[11px] font-bold text-[var(--mut)]">
                      <span className={msg.status === 'new' ? 'text-[var(--co)]' : 'text-[var(--te)]'}>
                        {msg.status === 'new'
                          ? t('New Inquiry', 'نیا پیغام')
                          : t('Reviewed', 'جائزہ شدہ')}
                      </span>{' '}
                      · {msg.topic} · {msg.name} (<span dir="ltr">{msg.email}</span>)
                    </div>
                    <p className="text-xs text-[var(--ink)] m-0 leading-relaxed" dir="auto">
                      {msg.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateContactMessageStatus(msg.id, msg.status === 'new' ? 'reviewed' : 'new')
                      }
                      className="inline-flex items-center h-7 px-2.5 rounded-lg text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer"
                    >
                      {msg.status === 'new'
                        ? t('Mark Reviewed', 'جائزہ مکمل نشان زد کریں')
                        : t('Reopen', 'دوبارہ کھولیں')}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteContactMessage(msg.id)}
                      aria-label={t('Delete message', 'پیغام حذف کریں')}
                      className="inline-flex items-center justify-center h-7 px-2 rounded-lg bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
