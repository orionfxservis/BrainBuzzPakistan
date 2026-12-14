import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileUp,
  Inbox,
  Mail,
  Newspaper,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { ALL_GRADES, BOARDS, CHAPTERS_BY_SUBJECT, SUBJECTS, getGradesForBoard } from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import {
  trBlogCategory,
  trBoard,
  trGrade,
  trPaperType,
  trQuestionLang,
  trResourceType,
  trSubject,
} from '../lib/i18n';
import { exportAttemptReportPdf } from '../lib/pdfExport';
import {
  ALL_TEACHER_SECTIONS,
  TEACHER_SECTION_OPTIONS,
  type BlogCategory,
  type Difficulty,
  type PaperType,
  type QuestionLanguage,
  type QuizAttempt,
  type QuizAttemptItem,
  type ResourceType,
  type TeacherAccount,
  type TeacherSection,
  type UserRole,
} from '../types';

type ManageTab = 'questions' | 'papers' | 'resources' | 'blog' | 'grading' | 'teachers' | 'inbox';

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

export const ManagePage: React.FC = () => {
  const { profile, isAdmin, isTeacherOrAdmin } = useAuth();
  const { isUrdu, t } = useLanguage();
  const {
    questions,
    papers,
    studyResources,
    blogPosts,
    contactMessages,
    attempts,
    allUsers,
    teacherAccounts,
    notifications,
    addQuestion,
    deleteQuestion,
    addClassPaper,
    deleteClassPaper,
    addStudyResource,
    deleteStudyResource,
    uploadResourceFile,
    addBlogPost,
    deleteBlogPost,
    updateContactMessageStatus,
    deleteContactMessage,
    gradeAttempt,
    updateUserRole,
    createTeacherAccount,
    updateTeacherAccount,
    deleteTeacherAccount,
  } = useData();

  const [tab, setTab] = useState<ManageTab>('questions');

  // Available standards, boards, and studio sections for the current user
  const permittedGrades = useMemo(() => {
    if (isAdmin) return ALL_GRADES;
    const assigned = profile?.allowedStandards || [];
    return assigned.length > 0 ? assigned : [];
  }, [isAdmin, profile]);

  const permittedBoards = useMemo(() => {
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

  const visibleTabs = useMemo<Array<[ManageTab, string]>>(() => {
    const base: Array<[ManageTab, string]> = [];
    if (isAdmin || permittedSections.includes('questions')) {
      base.push(['questions', isUrdu ? 'سوالات بینک' : 'Question Bank']);
    }
    if (isAdmin || permittedSections.includes('papers')) {
      base.push(['papers', isUrdu ? 'کلاس پیپرز' : 'Class Papers']);
    }
    if (isAdmin || permittedSections.includes('resources')) {
      base.push([
        'resources',
        isUrdu ? `اسٹڈی نوٹس (${studyResources.length})` : `Study Resources (${studyResources.length})`,
      ]);
    }
    if (isAdmin || permittedSections.includes('blog')) {
      base.push([
        'blog',
        isUrdu ? `بلاگ (${blogPosts.length})` : `Blog (${blogPosts.length})`,
      ]);
    }
    if (isAdmin || permittedSections.includes('grading')) {
      base.push([
        'grading',
        isUrdu ? `جوابات چیک کریں (${attempts.length})` : `Mark Answers (${attempts.length})`,
      ]);
    }
    if (isAdmin) {
      base.push([
        'teachers',
        isUrdu
          ? `اساتذہ اور جماعتیں (${teacherAccounts.length})`
          : `Teachers & Standards (${teacherAccounts.length})`,
      ]);
      const newCount = contactMessages.filter((m) => m.status === 'new').length;
      base.push([
        'inbox',
        isUrdu ? `رابطہ ان باکس (${newCount})` : `Contact Inbox (${newCount})`,
      ]);
    }
    return base;
  }, [
    isAdmin,
    isUrdu,
    permittedSections,
    studyResources.length,
    blogPosts.length,
    attempts.length,
    teacherAccounts.length,
    contactMessages,
  ]);

  useEffect(() => {
    if (visibleTabs.length > 0 && !visibleTabs.some(([k]) => k === tab)) {
      setTab(visibleTabs[0][0]);
    }
  }, [visibleTabs, tab]);

  // Question form state
  const [qBoard, setQBoard] = useState('Federal Board');
  const [qGrade, setQGrade] = useState(permittedGrades[0] || 'Grade 10');
  const [qSubject, setQSubject] = useState('Physics');
  const [qChapter, setQChapter] = useState('');
  const [qDifficulty, setQDifficulty] = useState<Difficulty>('Medium');
  const [qLanguage, setQLanguage] = useState<QuestionLanguage>('English');
  const [qMarks, setQMarks] = useState(1);
  const [qText, setQText] = useState('');
  const [qUrduText, setQUrduText] = useState('');
  const [answerSlots, setAnswerSlots] = useState<AnswerSlot[]>(INITIAL_SLOTS);
  const [qExplanation, setQExplanation] = useState('');
  const [qUrduExplanation, setQUrduExplanation] = useState('');
  const [qMsg, setQMsg] = useState('');
  const [qError, setQError] = useState('');
  const [qSaving, setQSaving] = useState(false);

  // Study Resources form state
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
  const [rUploading, setRUploading] = useState(false);
  const [rSaving, setRSaving] = useState(false);
  const [rMsg, setRMsg] = useState('');

  // Blog Post form state
  const [bTitle, setBTitle] = useState('');
  const [bCategory, setBCategory] = useState<BlogCategory>('Study Guide');
  const [bLanguage, setBLanguage] = useState<QuestionLanguage>('English');
  const [bSummary, setBSummary] = useState('');
  const [bContent, setBContent] = useState('');
  const [bSaving, setBSaving] = useState(false);
  const [bMsg, setBMsg] = useState('');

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

  // Class Paper form state
  const [pTitle, setPTitle] = useState('');
  const [pBoard, setPBoard] = useState('Sindh Board');
  const [pGrade, setPGrade] = useState('Grade 10');
  const [pSubject, setPSubject] = useState('Physics');
  const [pYear, setPYear] = useState('2026');
  const [pType, setPType] = useState<PaperType>('Model Paper');
  const [pDuration, setPDuration] = useState(180);
  const [pTotalMarks, setPTotalMarks] = useState(85);
  const [pSecHeading, setPSecHeading] = useState('Section A — Objective & Short Questions');
  const [pSecInst, setPSecInst] = useState('Attempt all questions clearly.');
  const [pSecItemsRaw, setPSecItemsRaw] = useState('');
  const [pMsg, setPMsg] = useState('');
  const [pSaving, setPSaving] = useState(false);

  const availablePGrades = useMemo(() => getGradesForBoard(pBoard), [pBoard]);

  // Grading state
  const [gradingAttempt, setGradingAttempt] = useState<QuizAttempt | null>(null);
  const [gradingItems, setGradingItems] = useState<QuizAttemptItem[]>([]);
  const [gradingMarks, setGradingMarks] = useState(0);
  const [gradingFeedback, setGradingFeedback] = useState('');
  const [notifyParentNow, setNotifyParentNow] = useState(true);
  const [gradingMsg, setGradingMsg] = useState('');
  const [gradingSaving, setGradingSaving] = useState(false);

  // Admin: Create Teacher Account state
  const [tName, setTName] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tStandards, setTStandards] = useState<string[]>(['Grade 9', 'Grade 10']);
  const [tBoards, setTBoards] = useState<string[]>(['Federal Board', 'Sindh Board', 'Punjab Board']);
  const [tSections, setTSections] = useState<TeacherSection[]>([...ALL_TEACHER_SECTIONS]);
  const [tMsg, setTMsg] = useState('');
  const [tError, setTError] = useState('');
  const [tSaving, setTSaving] = useState(false);

  // Admin: Edit existing teacher standards modal/inline state
  const [editingTeacher, setEditingTeacher] = useState<TeacherAccount | null>(null);
  const [editStandards, setEditStandards] = useState<string[]>([]);
  const [editTeacherSections, setEditTeacherSections] = useState<TeacherSection[]>([
    ...ALL_TEACHER_SECTIONS,
  ]);

  const sectionLabelMap = useMemo(
    () => new Map(TEACHER_SECTION_OPTIONS.map((s) => [s.id, isUrdu ? s.urduLabel : s.label])),
    [isUrdu]
  );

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
        i === idx
          ? { ...slot, enabled, isCorrect: enabled ? slot.isCorrect : false }
          : slot
      )
    );
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setQMsg('');
    setQError('');

    if (!isAdmin && permittedGrades.length === 0) {
      setQError(
        t(
          'No standards assigned to your teacher account yet. Contact your Admin.',
          'آپ کے ٹیچر اکاؤنٹ کو ابھی تک کوئی جماعت تفویض نہیں کی گئی۔ ایڈمن سے رابطہ کریں۔'
        )
      );
      return;
    }

    if (!qText.trim()) {
      setQError(t('Please enter the question text first.', 'پہلے سوال کا متن درج کریں۔'));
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

    setQSaving(true);
    try {
      await addQuestion({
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
        isPublished: true,
      });
      setQText('');
      setQUrduText('');
      setQChapter('');
      setAnswerSlots((prev) =>
        prev.map((slot) => ({ ...slot, text: '', isCorrect: false }))
      );
      setQExplanation('');
      setQUrduExplanation('');
      setQMsg(
        t(
          `✓ Question saved with ${enabledOptions.length} enabled answer options for ${qGrade}!`,
          `✓ ${trGrade(qGrade, true)} کے لیے ${enabledOptions.length} آپشنز کے ساتھ سوال محفوظ ہو گیا!`
        )
      );
    } catch (err) {
      setQError(
        err instanceof Error ? err.message : t('Unable to save question.', 'سوال محفوظ نہیں ہو سکا۔')
      );
    } finally {
      setQSaving(false);
    }
  };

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
    }
  };

  const handleAddStudyResource = async (e: React.FormEvent) => {
    e.preventDefault();
    setRMsg('');
    if (!rTitle.trim() || rContent.trim().length < 5) {
      setRMsg(
        t(
          'Enter a resource title and at least 5 characters of study content.',
          'نوٹس کا عنوان اور کم از کم 5 حروف پر مشتمل مواد درج کریں۔'
        )
      );
      return;
    }
    setRSaving(true);
    try {
      await addStudyResource({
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
        isPublished: true,
      });
      setRTitle('');
      setRChapter('');
      setRContent('');
      setRFileUrl('');
      setRFileName('');
      setRMsg(t('✓ Study resource published!', '✓ اسٹڈی نوٹس شائع ہو گئے!'));
    } catch (err) {
      setRMsg(
        err instanceof Error
          ? err.message
          : t('Unable to publish study resource.', 'اسٹڈی نوٹس شائع نہیں ہو سکے۔')
      );
    } finally {
      setRSaving(false);
    }
  };

  const handleAddBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setBMsg('');
    if (!bTitle.trim() || bSummary.trim().length < 5 || bContent.trim().length < 10) {
      setBMsg(
        t(
          'Enter an article title, summary (5+ chars), and body content (10+ chars).',
          'مضمون کا عنوان، خلاصہ (5+ حروف) اور مکمل متن (10+ حروف) درج کریں۔'
        )
      );
      return;
    }
    setBSaving(true);
    try {
      await addBlogPost({
        title: bTitle,
        category: bCategory,
        language: bLanguage,
        summary: bSummary,
        content: bContent,
        isPublished: true,
      });
      setBTitle('');
      setBSummary('');
      setBContent('');
      setBMsg(t('✓ Blog article published!', '✓ بلاگ مضمون شائع ہو گیا!'));
    } catch (err) {
      setBMsg(
        err instanceof Error ? err.message : t('Unable to publish article.', 'مضمون شائع نہیں ہو سکا۔')
      );
    } finally {
      setBSaving(false);
    }
  };

  const handleAddPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    setPMsg('');
    const items = pSecItemsRaw
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (!pTitle.trim() || items.length === 0) {
      setPMsg(
        t(
          'Enter a paper title and at least one question/line.',
          'پرچے کا عنوان اور کم از کم ایک سوال یا سطر درج کریں۔'
        )
      );
      return;
    }

    setPSaving(true);
    try {
      await addClassPaper({
        title: pTitle,
        board: pBoard,
        grade: pGrade,
        subject: pSubject,
        year: pYear,
        paperType: pType,
        durationMinutes: pDuration,
        totalMarks: pTotalMarks,
        sections: [
          {
            heading: pSecHeading.trim() || 'Section A',
            instructions: pSecInst.trim(),
            items,
          },
        ],
        isPublished: true,
      });
      setPTitle('');
      setPSecItemsRaw('');
      setPMsg(t('✓ Class paper published!', '✓ کلاس پیپر شائع ہو گیا!'));
    } catch (err) {
      setPMsg(
        err instanceof Error ? err.message : t('Unable to publish paper.', 'پیپر شائع نہیں ہو سکا۔')
      );
    } finally {
      setPSaving(false);
    }
  };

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

  const toggleStandardSelection = (std: string, list: string[], setter: (v: string[]) => void) => {
    if (list.includes(std)) setter(list.filter((s) => s !== std));
    else setter([...list, std]);
  };

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setTMsg('');
    setTError('');
    setTSaving(true);
    try {
      await createTeacherAccount({
        email: tEmail,
        displayName: tName,
        allowedStandards: tStandards,
        allowedBoards: tBoards,
        allowedSections: tSections,
      });
      setTMsg(
        t(
          `✓ Teacher account created for ${tEmail.trim().toLowerCase()} with access to ${tStandards.join(', ')}. They can now sign in and manage their assigned sections.`,
          `✓ ${tEmail.trim().toLowerCase()} کے لیے ٹیچر اکاؤنٹ ${tStandards.map((g) => trGrade(g, true)).join('، ')} تک رسائی کے ساتھ بنا دیا گیا ہے۔`
        )
      );
      setTName('');
      setTEmail('');
    } catch (err) {
      setTError(
        err instanceof Error
          ? err.message
          : t('Failed to create teacher account.', 'ٹیچر اکاؤنٹ بنانے میں ناکامی ہوئی۔')
      );
    } finally {
      setTSaving(false);
    }
  };

  const handleSaveEditedTeacher = async () => {
    if (!editingTeacher || editStandards.length === 0) return;
    await updateTeacherAccount({
      email: editingTeacher.email,
      displayName: editingTeacher.displayName,
      allowedStandards: editStandards,
      allowedBoards: editingTeacher.allowedBoards,
      allowedSections: editTeacherSections,
      active: editingTeacher.active,
    });
    setEditingTeacher(null);
    setTMsg(
      t(
        `✓ Updated assigned standards & sections for ${editingTeacher.displayName}.`,
        `✓ ${editingTeacher.displayName} کے لیے تفویض کردہ جماعتیں اور سیکشنز اپڈیٹ ہو گئے۔`
      )
    );
  };

  const handleRoleChange = async (uid: string, role: UserRole) => {
    await updateUserRole(uid, role, role === 'teacher' ? ['Grade 9', 'Grade 10'] : undefined);
    setTMsg(t('✓ User role updated.', '✓ صارف کا کردار اپڈیٹ ہو گیا۔'));
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-6 text-start">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isAdmin
              ? t('Admin Studio', 'ایڈمن اسٹوڈیو')
              : t('Teacher Question & Grading Studio', 'ٹیچر سوالات اور گریڈنگ اسٹوڈیو')}
          </h1>
          <p className="a text-sm text-[var(--mut)] mt-1">
            {isAdmin
              ? t(
                  'Create teacher accounts, assign standard rights, add 5-option MCQs, and mark student reports.',
                  'ٹیچر اکاؤنٹس بنائیں، جماعتی اختیارات مقرر کریں، 5 آپشنز والے MCQs شامل کریں اور طلباء کی رپورٹس چیک کریں۔'
                )
              : `${t('Assigned Standards:', 'تفویض کردہ جماعتیں:')} ${
                  permittedGrades.length
                    ? permittedGrades.map((g) => trGrade(g, isUrdu)).join('، ')
                    : t('None assigned yet', 'ابھی کوئی تفویض نہیں')
                }`}
          </p>
        </div>

        {/* Segmented Tabs */}
        <div className="inline-flex flex-wrap gap-1 p-1.5 rounded-full" style={{ background: 'var(--track)' }}>
          {visibleTabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold cursor-pointer border-0 transition-all whitespace-nowrap ${
                tab === key
                  ? 'bg-[var(--surface)] text-[var(--co)] shadow-sm'
                  : 'bg-transparent text-[var(--mut)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {!isAdmin && visibleTabs.length === 0 && (
        <div className="bb-panel a text-center space-y-2 py-8">
          <h2 className="text-xl font-extrabold m-0">
            {t('No Studio Sections Assigned Yet', 'ابھی کوئی اسٹوڈیو سیکشن تفویض نہیں ہوا')}
          </h2>
          <p className="text-sm text-[var(--mut)] m-0">
            {t(
              'Ask an administrator to assign your permitted sections in Profile & Language → Manage Users.',
              'ایڈمنسٹریٹر سے پروفائل اور زبان ← صارفین کا انتظام میں اپنے سیکشنز مقرر کروائیں۔'
            )}
          </p>
        </div>
      )}

      {/* TAB 1: QUESTION BANK (5 CHECKBOX ANSWER OPTIONS + ENABLE MARKING) */}
      {tab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddQuestion} className="bb-panel a lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold">
                {t('Enter Question & Answer Options', 'سوال اور جوابی آپشنز درج کریں')}
              </h2>
              {!isAdmin && (
                <span className="text-xs font-bold text-[var(--te)]">
                  {t('Standard Scope:', 'مجاز جماعتیں:')}{' '}
                  {permittedGrades.length
                    ? permittedGrades.map((g) => trGrade(g, isUrdu)).join(' · ')
                    : t('Unassigned', 'غیر تفویض کردہ')}
                </span>
              )}
            </div>

            {!isAdmin && permittedGrades.length === 0 && (
              <div className="p-3.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-xs font-semibold text-rose-500">
                {t(
                  'Your teacher account does not have any Standard / Grade assigned yet. Ask the Admin to assign standards in Admin Studio.',
                  'آپ کے ٹیچر اکاؤنٹ کو ابھی کوئی جماعت تفویض نہیں ہوئی۔ ایڈمن سے ایڈمن اسٹوڈیو میں جماعتیں مقرر کروائیں۔'
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">{t('Board', 'تعلیمی بورڈ')}</label>
                <select
                  value={qBoard}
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
                  className="bb-input text-sm"
                >
                  {BOARDS.filter((b) => permittedBoards.includes(b.name)).map((b) => (
                    <option key={b.name} value={b.name}>
                      {trBoard(b.name, isUrdu)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  {t('Standard / Grade (Assigned Rights)', 'جماعت / کلاس (مجاز حقوق)')}
                </label>
                <select
                  value={qGrade}
                  onChange={(e) => setQGrade(e.target.value)}
                  disabled={availableQGrades.length === 0}
                  className="bb-input text-sm"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">{t('Subject', 'مضمون')}</label>
                <select value={qSubject} onChange={(e) => setQSubject(e.target.value)} className="bb-input text-sm">
                  {SUBJECTS.map((s) => (
                    <option key={s.name} value={s.name}>
                      {trSubject(s.name, isUrdu)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('Difficulty', 'سطح')}</label>
                <select
                  value={qDifficulty}
                  onChange={(e) => setQDifficulty(e.target.value as Difficulty)}
                  className="bb-input text-sm"
                >
                  <option value="Easy">{t('Easy', 'آسان')}</option>
                  <option value="Medium">{t('Medium', 'درمیانہ')}</option>
                  <option value="Hard">{t('Hard', 'مشکل')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('Language', 'زبان')}</label>
                <select
                  value={qLanguage}
                  onChange={(e) => setQLanguage(e.target.value as QuestionLanguage)}
                  className="bb-input text-sm"
                >
                  <option value="English">{t('English', 'انگریزی')}</option>
                  <option value="Urdu">{t('Urdu', 'اردو')}</option>
                  <option value="Bilingual">{t('Bilingual', 'دو لسانی')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('Marks', 'نمبر')}</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={qMarks}
                  onChange={(e) => setQMarks(Number(e.target.value))}
                  className="bb-input text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">
                  {t('Chapter / Topic (optional)', 'باب / موضوع (اختیاری)')}
                </label>
                <input
                  type="text"
                  list="chapter-suggestions"
                  value={qChapter}
                  onChange={(e) => setQChapter(e.target.value)}
                  placeholder={t('e.g. Kinematics & Vectors', 'مثلاً کائنی میٹکس اور ویکٹرز')}
                  className="bb-input text-sm"
                />
                <datalist id="chapter-suggestions">
                  {(CHAPTERS_BY_SUBJECT[qSubject] || []).map((ch) => (
                    <option key={ch} value={ch} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  {t('Urdu Question Text (optional bilingual)', 'اردو سوال کا متن (اختیاری دو لسانی)')}
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={qUrduText}
                  onChange={(e) => setQUrduText(e.target.value)}
                  placeholder="اردو سوال (اختیاری)"
                  className="bb-input text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">{t('Question', 'سوال')}</label>
              <textarea
                rows={3}
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder={t('Type your question here...', 'اپنا سوال یہاں لکھیں...')}
                className="bb-input text-sm"
              />
            </div>

            {/* 5 Answer Checkboxes + Enable Counter */}
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-extrabold">
                    {t(
                      `Answer Options (${enabledCount} of 5 Enabled)`,
                      `جوابی آپشنز (5 میں سے ${enabledCount} فعال)`
                    )}
                  </div>
                  <div className="text-xs text-[var(--mut)]">
                    {t(
                      'Mark how many of the 5 answer checkbox options are enabled, then tick the correct answer(s).',
                      'منتخب کریں کہ 5 میں سے کتنے جوابی آپشنز فعال ہوں گے، پھر درست جواب پر ٹک لگائیں۔'
                    )}
                  </div>
                </div>
                <div className="inline-flex p-1 rounded-full" style={{ background: 'var(--track)' }}>
                  {[2, 3, 4, 5].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setEnabledOptionsCount(cnt)}
                      className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer border-0 tabular-nums ${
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

              <div className="space-y-2.5">
                {answerSlots.map((slot, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border transition-opacity flex flex-wrap sm:flex-nowrap items-center gap-2.5 ${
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
                        className="w-4 h-4 accent-[var(--sk)]"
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
                      className="bb-input text-sm flex-1 min-w-[160px]"
                    />

                    <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0">
                      <input
                        type="checkbox"
                        disabled={!slot.enabled}
                        checked={slot.isCorrect}
                        onChange={(e) =>
                          setAnswerSlots((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, isCorrect: e.target.checked } : s))
                          )
                        }
                        className="w-5 h-5 accent-[var(--ok)]"
                      />
                      <span className={slot.isCorrect ? 'text-emerald-500' : 'text-[var(--mut)]'}>
                        {t('Correct', 'درست')}
                      </span>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">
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
                  className="bb-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  {t('Urdu Explanation (optional)', 'اردو وضاحت (اختیاری)')}
                </label>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={qUrduExplanation}
                  onChange={(e) => setQUrduExplanation(e.target.value)}
                  placeholder="اردو وضاحت (اختیاری)"
                  className="bb-input text-sm"
                />
              </div>
            </div>

            {qError && <p className="text-xs font-bold text-rose-500">{qError}</p>}
            {qMsg && <p className="text-xs font-bold text-emerald-500">{qMsg}</p>}

            <button
              type="submit"
              disabled={qSaving || (!isAdmin && permittedGrades.length === 0)}
              className="bb-btn sm"
            >
              <Plus className="w-4 h-4" />
              <span>
                {qSaving
                  ? t('Saving...', 'محفوظ ہو رہا ہے...')
                  : t('Save Question & Answers', 'سوال اور جوابات محفوظ کریں')}
              </span>
            </button>
          </form>

          <div className="bb-panel a lg:col-span-5 space-y-3 max-h-[820px] overflow-y-auto">
            <h2 className="text-xl font-extrabold">
              {t(`Question Bank (${questions.length})`, `سوالات بینک (${questions.length})`)}
            </h2>
            {questions.map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs text-[var(--mut)] font-semibold">
                    <span className="text-[var(--co)] font-bold">{trBoard(q.board, isUrdu)}</span> ·{' '}
                    {trGrade(q.grade, isUrdu)} · {trSubject(q.subject, isUrdu)} · {q.options.length}{' '}
                    {t('enabled opts', 'فعال آپشنز')}
                  </div>
                  <div className="font-bold text-sm" dir="auto">
                    {isUrdu && q.urduQuestionText ? q.urduQuestionText : q.questionText}
                  </div>
                </div>
                {!q.id.startsWith('seed_') && (
                  <button
                    type="button"
                    onClick={() => deleteQuestion(q.id)}
                    aria-label={t('Delete question', 'سوال حذف کریں')}
                    className="p-2 rounded-xl bg-rose-500/15 text-rose-500 border-0 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CLASS PAPERS */}
      {tab === 'papers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddPaper} className="bb-panel a lg:col-span-6 space-y-3.5">
            <h2 className="text-xl font-extrabold">
              {t('Publish New Class Paper', 'نیا کلاس پیپر شائع کریں')}
            </h2>
            <div>
              <label className="block text-xs font-bold mb-1">
                {t('Paper Title', 'پرچے کا عنوان')}
              </label>
              <input
                type="text"
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                placeholder={t(
                  'e.g. BSEK Grade 10 Physics Annual Paper',
                  'مثلاً سندھ بورڈ جماعت دہم فزکس سالانہ پرچہ'
                )}
                className="bb-input text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">{t('Board', 'بورڈ')}</label>
                <select
                  value={pBoard}
                  onChange={(e) => {
                    const nextBoard = e.target.value;
                    setPBoard(nextBoard);
                    const nextGrades = getGradesForBoard(nextBoard);
                    if (!nextGrades.includes(pGrade)) {
                      setPGrade(nextGrades[0] || 'General');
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
                <label className="block text-xs font-bold mb-1">{t('Grade', 'جماعت')}</label>
                <select value={pGrade} onChange={(e) => setPGrade(e.target.value)} className="bb-input text-sm">
                  {availablePGrades.map((g) => (
                    <option key={g} value={g}>
                      {trGrade(g, isUrdu)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('Subject', 'مضمون')}</label>
                <select value={pSubject} onChange={(e) => setPSubject(e.target.value)} className="bb-input text-sm">
                  {SUBJECTS.map((s) => (
                    <option key={s.name} value={s.name}>
                      {trSubject(s.name, isUrdu)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">{t('Year', 'سال')}</label>
                <input type="text" value={pYear} onChange={(e) => setPYear(e.target.value)} className="bb-input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('Type', 'قسم')}</label>
                <select
                  value={pType}
                  onChange={(e) => setPType(e.target.value as PaperType)}
                  className="bb-input text-sm"
                >
                  <option value="Past Paper">{trPaperType('Past Paper', isUrdu)}</option>
                  <option value="Model Paper">{trPaperType('Model Paper', isUrdu)}</option>
                  <option value="Guess Paper">{trPaperType('Guess Paper', isUrdu)}</option>
                  <option value="Syllabus Guide">{trPaperType('Syllabus Guide', isUrdu)}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('Mins', 'منٹ')}</label>
                <input
                  type="number"
                  value={pDuration}
                  onChange={(e) => setPDuration(Number(e.target.value))}
                  className="bb-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('Marks', 'نمبر')}</label>
                <input
                  type="number"
                  value={pTotalMarks}
                  onChange={(e) => setPTotalMarks(Number(e.target.value))}
                  className="bb-input text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                {t('Section Heading', 'سیکشن کا عنوان')}
              </label>
              <input
                type="text"
                value={pSecHeading}
                onChange={(e) => setPSecHeading(e.target.value)}
                className="bb-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                {t('Instructions', 'ہدایات')}
              </label>
              <input
                type="text"
                value={pSecInst}
                onChange={(e) => setPSecInst(e.target.value)}
                className="bb-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                {t('Questions / Topics (one per line)', 'سوالات / موضوعات (فی سطر ایک)')}
              </label>
              <textarea
                rows={4}
                value={pSecItemsRaw}
                onChange={(e) => setPSecItemsRaw(e.target.value)}
                placeholder={'1. Derive v = u + at graphically.\n2. Define Newton’s second law of motion.'}
                className="bb-input text-sm"
              />
            </div>

            {pMsg && <p className="text-xs font-bold text-[var(--te)]">{pMsg}</p>}

            <button type="submit" disabled={pSaving} className="bb-btn sm">
              <Plus className="w-4 h-4" />
              <span>
                {pSaving
                  ? t('Publishing...', 'شائع ہو رہا ہے...')
                  : t('Publish Class Paper', 'کلاس پیپر شائع کریں')}
              </span>
            </button>
          </form>

          <div className="bb-panel a lg:col-span-6 space-y-3 max-h-[760px] overflow-y-auto">
            <h2 className="text-xl font-extrabold">
              {t(`Published Class Papers (${papers.length})`, `شائع شدہ کلاس پیپرز (${papers.length})`)}
            </h2>
            {papers.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-[var(--mut)]">
                    <span className="text-[var(--co)] font-bold">{trBoard(p.board, isUrdu)}</span> ·{' '}
                    {trGrade(p.grade, isUrdu)} · {trSubject(p.subject, isUrdu)} ({p.year})
                  </div>
                  <div className="font-bold text-sm mt-0.5" dir="auto">
                    {p.title}
                  </div>
                </div>
                {!p.id.startsWith('paper_') && (
                  <button
                    type="button"
                    onClick={() => deleteClassPaper(p.id)}
                    aria-label={t('Delete paper', 'پیپر حذف کریں')}
                    className="p-2 rounded-xl bg-rose-500/15 text-rose-500 border-0 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: MARK ANSWERS & GRADING */}
      {tab === 'grading' && (
        <div className="space-y-5">
          {gradingMsg && <div className="bb-panel p-4 text-sm font-bold text-emerald-500">{gradingMsg}</div>}

          <div className="bb-panel a">
            <h2 className="text-xl font-extrabold mb-4">
              {t(`Student Quiz Submissions (${attempts.length})`, `طلباء کے جمع کردہ کوئز (${attempts.length})`)}
            </h2>
            {attempts.length === 0 ? (
              <p className="text-sm text-[var(--mut)]">
                {t('No student quiz submissions recorded yet.', 'ابھی تک کسی طالب علم کا کوئز ریکارڈ نہیں ہوا۔')}
              </p>
            ) : (
              <div className="space-y-3">
                {attempts.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="text-xs text-[var(--mut)] font-semibold">
                        <strong className="text-[var(--ink)]">{a.studentName}</strong> ·{' '}
                        {trBoard(a.board, isUrdu)} · {trSubject(a.subject, isUrdu)} ·{' '}
                        <span className={a.teacherReviewed ? 'text-emerald-500' : 'text-[var(--co)]'}>
                          {a.teacherReviewed
                            ? t('Reviewed', 'چیک شدہ')
                            : t('Pending Review', 'چیکنگ کے منتظر')}
                        </span>
                      </div>
                      <div className="font-extrabold">{a.title}</div>
                      <div className="text-xs text-[var(--mut)] tabular-nums">
                        {t('Score:', 'اسکور:')} {a.teacherReviewed ? a.teacherMarks : a.autoScore}/{a.maxScore} (
                        {a.percentage}%) · {t('Parent:', 'والدین:')}{' '}
                        <span dir="ltr">{a.parentEmail || t('Not set', 'مقرر نہیں')}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => openGrading(a)} className="bb-btn sm">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t('Mark Answers', 'جوابات چیک کریں')}</span>
                      </button>
                      <button type="button" onClick={() => exportAttemptReportPdf(a)} className="bb-btn gh sm">
                        <Download className="w-4 h-4" />
                        <span>PDF</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {gradingAttempt && (
            <div className="bb-panel a space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--ln)]">
                <div>
                  <h3 className="text-xl font-extrabold">
                    {t('Marking:', 'جانچ:')} {gradingAttempt.studentName} — {gradingAttempt.title}
                  </h3>
                  <p className="text-xs text-[var(--mut)]">
                    {t(
                      'Toggle per-question marks below or set final teacher score & feedback.',
                      'نیچے ہر سوال کے نمبر تبدیل کریں یا حتمی نمبر اور ریمارکس درج کریں۔'
                    )}
                  </p>
                </div>
                <button type="button" onClick={() => setGradingAttempt(null)} className="bb-btn gh sm">
                  {t('Cancel', 'منسوخ کریں')}
                </button>
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pe-1">
                {gradingItems.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex-1 min-w-[240px]">
                      <div className="font-bold text-sm" dir="auto">
                        {idx + 1}. {it.questionText}
                      </div>
                      <div className="text-xs text-[var(--mut)] mt-1">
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
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border-0 cursor-pointer tabular-nums ${
                        it.marksAwarded > 0
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : 'bg-rose-500/20 text-rose-500'
                      }`}
                    >
                      {it.marksAwarded > 0 ? `✓ ${it.marksAwarded}/${it.maxMarks}` : `✕ 0/${it.maxMarks}`}
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[var(--ln)]">
                <div>
                  <label className="block text-xs font-bold mb-1">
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
                    className="bb-input text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1">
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
                    className="bb-input text-sm"
                  />
                </div>
              </div>

              {gradingAttempt.parentEmail && (
                <label className="flex items-center gap-2.5 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyParentNow}
                    onChange={(e) => setNotifyParentNow(e.target.checked)}
                    className="w-5 h-5 accent-[var(--ok)]"
                  />
                  <span>
                    <Mail className="w-4 h-4 inline me-1 text-[var(--te)]" />
                    {t(
                      `Send parent grade email notification to ${gradingAttempt.parentEmail}`,
                      `والدین کو رزلٹ کی ای میل اطلاع (${gradingAttempt.parentEmail}) پر بھیجیں`
                    )}
                  </span>
                </label>
              )}

              <button type="button" onClick={saveGrade} disabled={gradingSaving} className="bb-btn sm">
                {gradingSaving
                  ? t('Saving Grade...', 'محفوظ ہو رہا ہے...')
                  : t('Post Final Grade & Update Report', 'حتمی نمبر محفوظ کریں اور رپورٹ اپڈیٹ کریں')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ADMIN — CREATE TEACHER ACCOUNTS & ASSIGN STANDARD RIGHTS */}
      {tab === 'teachers' && isAdmin && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Create Teacher Form */}
            <form onSubmit={handleCreateTeacher} className="bb-panel a lg:col-span-6 space-y-4">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[var(--co)]" />
                <h2 className="text-xl font-extrabold">
                  {t('Create Teacher Account & Assign Standards', 'ٹیچر اکاؤنٹ بنائیں اور جماعتیں مقرر کریں')}
                </h2>
              </div>
              <p className="text-xs text-[var(--mut)]">
                {t(
                  "Enter the teacher's Google email and tick which standards/grades they are authorized to enter questions for. When they sign in, their Teacher dashboard activates automatically.",
                  'استاد کا گوگل ای میل درج کریں اور وہ جماعتیں منتخب کریں جن کے لیے وہ سوالات شامل کر سکیں۔ سائن ان کرنے پر ان کا ٹیچر ڈیش بورڈ خودکار فعال ہو جائے گا۔'
                )}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    {t('Teacher Full Name', 'استاد کا پورا نام')}
                  </label>
                  <input
                    type="text"
                    required
                    value={tName}
                    onChange={(e) => setTName(e.target.value)}
                    placeholder={t('e.g. Prof. Ayesha Khan', 'مثلاً پروفیسر عائشہ خان')}
                    className="bb-input text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    {t('Teacher Google Email', 'استاد کا گوگل ای میل')}
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    required
                    value={tEmail}
                    onChange={(e) => setTEmail(e.target.value)}
                    placeholder="teacher@gmail.com"
                    className="bb-input text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold">
                    {t(
                      `Assign Standards / Grades (${tStandards.length} selected)`,
                      `جماعتیں تفویض کریں (${tStandards.length} منتخب)`
                    )}
                  </label>
                  <div className="flex gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setTStandards([...ALL_GRADES])}
                      className="font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer"
                    >
                      {t('Select All', 'سب منتخب کریں')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTStandards([])}
                      className="font-bold text-[var(--mut)] bg-transparent border-0 cursor-pointer"
                    >
                      {t('Clear', 'صاف کریں')}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] max-h-[210px] overflow-y-auto">
                  {ALL_GRADES.map((std) => (
                    <label key={std} className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tStandards.includes(std)}
                        onChange={() => toggleStandardSelection(std, tStandards, setTStandards)}
                        className="w-4 h-4 accent-[var(--co)]"
                      />
                      <span>{trGrade(std, isUrdu)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">
                  {t('Allowed Boards', 'مجاز تعلیمی بورڈز')}
                </label>
                <div className="flex flex-wrap gap-2">
                  {BOARDS.map((b) => {
                    const checked = tBoards.includes(b.name);
                    return (
                      <label
                        key={b.name}
                        className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStandardSelection(b.name, tBoards, setTBoards)}
                          className="w-3.5 h-3.5 accent-[var(--te)]"
                        />
                        <span>{isUrdu ? trBoard(b.name, true) : b.shortName}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">
                  {t(
                    `Allowed Studio Sections (${tSections.length}/5)`,
                    `مجاز اسٹوڈیو سیکشنز (${tSections.length}/5)`
                  )}
                </label>
                <div className="flex flex-wrap gap-2">
                  {TEACHER_SECTION_OPTIONS.map((sec) => {
                    const checked = tSections.includes(sec.id);
                    return (
                      <label
                        key={sec.id}
                        className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStandardSelection(sec.id, tSections, (next) => setTSections(next as TeacherSection[]))}
                          className="w-3.5 h-3.5 accent-[var(--co)]"
                        />
                        <span>{isUrdu ? sec.urduLabel : sec.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {tError && <p className="text-xs font-bold text-rose-500">{tError}</p>}
              {tMsg && <p className="text-xs font-bold text-emerald-500">{tMsg}</p>}

              <button type="submit" disabled={tSaving} className="bb-btn sm">
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {tSaving
                    ? t('Creating Account...', 'اکاؤنٹ بنایا جا رہا ہے...')
                    : t('Create Teacher & Assign Standards', 'ٹیچر بنائیں اور جماعتیں مقرر کریں')}
                </span>
              </button>
            </form>

            {/* Existing Teacher Accounts List */}
            <div className="bb-panel a lg:col-span-6 space-y-3">
              <h2 className="text-xl font-extrabold">
                {t(
                  `Teacher Accounts & Standard Rights (${teacherAccounts.length})`,
                  `ٹیچر اکاؤنٹس اور جماعتی اختیارات (${teacherAccounts.length})`
                )}
              </h2>
              {teacherAccounts.length === 0 ? (
                <p className="text-sm text-[var(--mut)]">
                  {t(
                    'No teacher accounts created yet. Use the form to create a teacher account and assign their standards.',
                    'ابھی کوئی ٹیچر اکاؤنٹ نہیں بنایا گیا۔ نیا اکاؤنٹ بنانے اور جماعتیں تفویض کرنے کے لیے فارم استعمال کریں۔'
                  )}
                </p>
              ) : (
                <div className="space-y-3 max-h-[460px] overflow-y-auto">
                  {teacherAccounts.map((acc) => (
                    <div
                      key={acc.email}
                      className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-extrabold text-sm">{acc.displayName}</div>
                          <div className="text-xs text-[var(--mut)]" dir="ltr">
                            {acc.email}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTeacher(acc);
                              setEditStandards([...acc.allowedStandards]);
                              setEditTeacherSections(
                                acc.allowedSections?.length ? [...acc.allowedSections] : [...ALL_TEACHER_SECTIONS]
                              );
                            }}
                            className="bb-btn gh sm text-xs py-1 px-3"
                          >
                            {t('Edit Rights', 'اختیارات میں ترمیم')}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTeacherAccount(acc.email)}
                            aria-label={t('Delete teacher account', 'ٹیچر اکاؤنٹ حذف کریں')}
                            className="p-2 rounded-xl bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="text-xs text-[var(--te)] font-semibold">
                        {t('Standards:', 'جماعتیں:')}{' '}
                        {acc.allowedStandards.map((g) => trGrade(g, isUrdu)).join('، ')}
                        {acc.allowedSections?.length
                          ? ` · ${t('Sections:', 'سیکشنز:')} ${acc.allowedSections
                              .map((id) => sectionLabelMap.get(id) || id)
                              .join('، ')}`
                          : ''}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {editingTeacher && (
                <div className="p-4 rounded-2xl border border-[var(--co)] bg-[var(--surface)] space-y-3">
                  <div className="font-bold text-sm">
                    {t(
                      `Edit Rights & Standards for ${editingTeacher.displayName}`,
                      `${editingTeacher.displayName} کے اختیارات اور جماعتیں تبدیل کریں`
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {TEACHER_SECTION_OPTIONS.map((sec) => (
                      <label key={sec.id} className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editTeacherSections.includes(sec.id)}
                          onChange={() =>
                            toggleStandardSelection(sec.id, editTeacherSections, (next) =>
                              setEditTeacherSections(next as TeacherSection[])
                            )
                          }
                          className="w-3.5 h-3.5 accent-[var(--te)]"
                        />
                        <span>{isUrdu ? sec.urduLabel : sec.label}</span>
                      </label>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 max-h-[160px] overflow-y-auto">
                    {ALL_GRADES.map((std) => (
                      <label key={std} className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editStandards.includes(std)}
                          onChange={() => toggleStandardSelection(std, editStandards, setEditStandards)}
                          className="w-4 h-4 accent-[var(--co)]"
                        />
                        <span>{trGrade(std, isUrdu)}</span>
                      </label>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={handleSaveEditedTeacher} className="bb-btn sm">
                      {t('Save Rights', 'اختیارات محفوظ کریں')}
                    </button>
                    <button type="button" onClick={() => setEditingTeacher(null)} className="bb-btn gh sm">
                      {t('Cancel', 'منسوخ کریں')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Registered Users & Audit Log */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bb-panel a space-y-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[var(--co)]" />
                <h2 className="text-xl font-extrabold">
                  {t(`Signed-In Users (${allUsers.length})`, `رجسٹرڈ صارفین (${allUsers.length})`)}
                </h2>
              </div>
              <div className="space-y-2.5 max-h-[360px] overflow-y-auto">
                {allUsers.map((u) => (
                  <div
                    key={u.uid}
                    className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-sm">{u.displayName}</div>
                      <div className="text-xs text-[var(--mut)]">
                        <span dir="ltr">{u.email}</span> ·{' '}
                        {u.allowedStandards?.length
                          ? `${t('Standards:', 'جماعتیں:')} ${u.allowedStandards
                              .map((g) => trGrade(g, isUrdu))
                              .join('، ')}`
                          : trBoard(u.board, isUrdu)}
                      </div>
                    </div>
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                      className="bb-input text-xs w-auto py-1.5 px-3"
                    >
                      <option value="student">{t('Student', 'طالب علم')}</option>
                      <option value="teacher">{t('Teacher', 'استاد / ٹیچر')}</option>
                      <option value="parent">{t('Parent', 'والدین')}</option>
                      <option value="admin">{t('Admin', 'ایڈمن')}</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="bb-panel a space-y-3">
              <h2 className="text-xl font-extrabold">
                {t(
                  `Parent Notification Audit Log (${notifications.length})`,
                  `والدین کو اطلاعات کا ریکارڈ (${notifications.length})`
                )}
              </h2>
              {notifications.length === 0 ? (
                <p className="text-sm text-[var(--mut)]">
                  {t('No parent grade notifications dispatched yet.', 'ابھی تک والدین کو کوئی اطلاع نہیں بھیجی گئی۔')}
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[360px] overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] text-xs space-y-1"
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
                      <div className="text-[var(--mut)]">
                        {t('To:', 'بنام:')} <span dir="ltr">{n.parentEmail}</span> · {n.quizTitle} ·{' '}
                        {n.scoreText}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: STUDY RESOURCES + FIREBASE STORAGE UPLOAD */}
      {tab === 'resources' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddStudyResource} className="bb-panel a lg:col-span-6 space-y-3.5">
            <h2 className="text-xl font-extrabold m-0">
              {t('Publish Study Resource / Notes', 'اسٹڈی نوٹس / مواد شائع کریں')}
            </h2>
            <div>
              <label className="block text-xs font-bold mb-1">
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
                className="bb-input text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">{t('Board', 'بورڈ')}</label>
                <select value={rBoard} onChange={(e) => setRBoard(e.target.value)} className="bb-input text-sm">
                  {BOARDS.map((b) => (
                    <option key={b.name} value={b.name}>
                      {trBoard(b.name, isUrdu)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('Grade', 'جماعت')}</label>
                <select value={rGrade} onChange={(e) => setRGrade(e.target.value)} className="bb-input text-sm">
                  {getGradesForBoard(rBoard).map((g) => (
                    <option key={g} value={g}>
                      {trGrade(g, isUrdu)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('Subject', 'مضمون')}</label>
                <select value={rSubject} onChange={(e) => setRSubject(e.target.value)} className="bb-input text-sm">
                  {SUBJECTS.map((s) => (
                    <option key={s.name} value={s.name}>
                      {trSubject(s.name, isUrdu)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">{t('Type', 'قسم')}</label>
                <select
                  value={rType}
                  onChange={(e) => setRType(e.target.value as ResourceType)}
                  className="bb-input text-sm"
                >
                  <option value="Notes">{trResourceType('Notes', isUrdu)}</option>
                  <option value="Study Guide">{trResourceType('Study Guide', isUrdu)}</option>
                  <option value="Formula Sheet">{trResourceType('Formula Sheet', isUrdu)}</option>
                  <option value="Past Paper">{trResourceType('Past Paper', isUrdu)}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('Language', 'زبان')}</label>
                <select
                  value={rLanguage}
                  onChange={(e) => setRLanguage(e.target.value as QuestionLanguage)}
                  className="bb-input text-sm"
                >
                  <option value="English">{t('English', 'انگریزی')}</option>
                  <option value="Urdu">{t('Urdu', 'اردو')}</option>
                  <option value="Bilingual">{t('Bilingual', 'دو لسانی')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  {t('Chapter (optional)', 'باب (اختیاری)')}
                </label>
                <input
                  type="text"
                  value={rChapter}
                  onChange={(e) => setRChapter(e.target.value)}
                  placeholder={t('Chapter name', 'باب کا نام')}
                  className="bb-input text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                {t('Notes / Study Content', 'نوٹس / تعلیمی مواد')}
              </label>
              <textarea
                rows={5}
                value={rContent}
                onChange={(e) => setRContent(e.target.value)}
                placeholder={t(
                  'Write concise notes, definitions, formulas, or exam tips...',
                  'مختصر نوٹس، تعریفیں، فارمولے یا امتحانی نکات لکھیں...'
                )}
                className="bb-input text-sm"
              />
            </div>

            <div className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold">
                <FileUp className="w-4 h-4 text-[var(--te)]" />
                <span>
                  {t(
                    'Optional PDF / Document Attachment (Firebase Storage, max 10 MB)',
                    'اختیاری PDF / دستاویز منسلک کریں (زیادہ سے زیادہ 10 MB)'
                  )}
                </span>
              </label>
              <input
                type="file"
                accept=".pdf,.txt,.png,.jpg,.jpeg,.webp"
                onChange={handleResourceUpload}
                disabled={rUploading}
                className="text-xs block w-full"
              />
              {rFileName && (
                <div className="text-xs font-bold text-emerald-500">
                  {t('Attached:', 'منسلک:')} {rFileName}
                </div>
              )}
            </div>

            {rMsg && <p className="text-xs font-bold text-[var(--te)] m-0">{rMsg}</p>}

            <button type="submit" disabled={rSaving || rUploading} className="bb-btn sm">
              <Plus className="w-4 h-4" />
              <span>
                {rSaving
                  ? t('Publishing...', 'شائع ہو رہا ہے...')
                  : t('Publish Study Resource', 'اسٹڈی نوٹس شائع کریں')}
              </span>
            </button>
          </form>

          <div className="bb-panel a lg:col-span-6 space-y-3 max-h-[760px] overflow-y-auto">
            <h2 className="text-xl font-extrabold m-0">
              {t(`Study Resources (${studyResources.length})`, `اسٹڈی نوٹس (${studyResources.length})`)}
            </h2>
            {studyResources.map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-[var(--mut)]">
                    <span className="text-[var(--co)] font-bold">
                      {trResourceType(r.resourceType, isUrdu)}
                    </span>{' '}
                    · {trBoard(r.board, isUrdu)} · {trGrade(r.grade, isUrdu)} ·{' '}
                    {trSubject(r.subject, isUrdu)}
                  </div>
                  <div className="font-bold text-sm mt-0.5" dir="auto">
                    {r.title}
                  </div>
                </div>
                {!r.id.startsWith('res_') && (
                  <button
                    type="button"
                    onClick={() => deleteStudyResource(r.id)}
                    aria-label={t('Delete study resource', 'اسٹڈی نوٹس حذف کریں')}
                    className="p-2 rounded-xl bg-rose-500/15 text-rose-500 border-0 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: EDUCATIONAL BLOG & ANNOUNCEMENTS */}
      {tab === 'blog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddBlogPost} className="bb-panel a lg:col-span-6 space-y-3.5">
            <div className="flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-[var(--co)]" />
              <h2 className="text-xl font-extrabold m-0">
                {t('Publish Educational Article', 'تعلیمی مضمون شائع کریں')}
              </h2>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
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
                className="bb-input text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">{t('Category', 'زمرہ')}</label>
                <select
                  value={bCategory}
                  onChange={(e) => setBCategory(e.target.value as BlogCategory)}
                  className="bb-input text-sm"
                >
                  <option value="Study Guide">{trBlogCategory('Study Guide', isUrdu)}</option>
                  <option value="Exam Alert">{trBlogCategory('Exam Alert', isUrdu)}</option>
                  <option value="Syllabus Update">{trBlogCategory('Syllabus Update', isUrdu)}</option>
                  <option value="Success Tips">{trBlogCategory('Success Tips', isUrdu)}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t('Language', 'زبان')}</label>
                <select
                  value={bLanguage}
                  onChange={(e) => setBLanguage(e.target.value as QuestionLanguage)}
                  className="bb-input text-sm"
                >
                  <option value="English">{t('English', 'انگریزی')}</option>
                  <option value="Urdu">{t('Urdu', 'اردو')}</option>
                  <option value="Bilingual">{t('Bilingual', 'دو لسانی')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">{t('Summary', 'خلاصہ')}</label>
              <input
                type="text"
                value={bSummary}
                onChange={(e) => setBSummary(e.target.value)}
                placeholder={t('Short 1–2 sentence preview...', '1 سے 2 جملوں کا مختصر تعارف...')}
                className="bb-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                {t('Full Article Body', 'مکمل مضمون')}
              </label>
              <textarea
                rows={6}
                value={bContent}
                onChange={(e) => setBContent(e.target.value)}
                placeholder={t(
                  'Write the full educational article or announcement...',
                  'مکمل تعلیمی مضمون یا اعلان یہاں تحریر کریں...'
                )}
                className="bb-input text-sm"
              />
            </div>

            {bMsg && <p className="text-xs font-bold text-[var(--te)] m-0">{bMsg}</p>}

            <button type="submit" disabled={bSaving} className="bb-btn sm">
              <Plus className="w-4 h-4" />
              <span>
                {bSaving ? t('Publishing...', 'شائع ہو رہا ہے...') : t('Publish Article', 'مضمون شائع کریں')}
              </span>
            </button>
          </form>

          <div className="bb-panel a lg:col-span-6 space-y-3 max-h-[760px] overflow-y-auto">
            <h2 className="text-xl font-extrabold m-0">
              {t(`Published Blog Articles (${blogPosts.length})`, `شائع شدہ بلاگ مضامین (${blogPosts.length})`)}
            </h2>
            {blogPosts.map((post) => (
              <div
                key={post.id}
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-[var(--mut)]">
                    <span className="text-[var(--co)] font-bold">
                      {trBlogCategory(post.category, isUrdu)}
                    </span>{' '}
                    · {trQuestionLang(post.language, isUrdu)} · {post.authorName}
                  </div>
                  <div className="font-bold text-sm mt-0.5" dir="auto">
                    {post.title}
                  </div>
                </div>
                {!post.id.startsWith('blog_') && (
                  <button
                    type="button"
                    onClick={() => deleteBlogPost(post.id)}
                    aria-label={t('Delete blog post', 'بلاگ پوسٹ حذف کریں')}
                    className="p-2 rounded-xl bg-rose-500/15 text-rose-500 border-0 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: ADMIN — CONTACT US MESSAGES INBOX */}
      {tab === 'inbox' && isAdmin && (
        <div className="bb-panel a space-y-4">
          <div className="flex items-center gap-2">
            <Inbox className="w-5 h-5 text-[var(--co)]" />
            <h2 className="text-xl font-extrabold m-0">
              {t(
                `Student Support & Contact Inbox (${contactMessages.length})`,
                `طلباء سپورٹ اور رابطہ ان باکس (${contactMessages.length})`
              )}
            </h2>
          </div>

          {contactMessages.length === 0 ? (
            <p className="text-sm text-[var(--mut)] m-0">
              {t(
                'No student contact messages received yet. Submissions from the Contact Us form appear here automatically.',
                'ابھی تک کوئی پیغام موصول نہیں ہوا۔ رابطہ فارم کے پیغامات خودکار طور پر یہاں ظاہر ہوتے ہیں۔'
              )}
            </p>
          ) : (
            <div className="space-y-3">
              {contactMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-start justify-between gap-4"
                >
                  <div className="space-y-1 flex-1 min-w-[240px]">
                    <div className="text-xs font-bold text-[var(--mut)]">
                      <span className={msg.status === 'new' ? 'text-[var(--co)]' : 'text-[var(--te)]'}>
                        {msg.status === 'new'
                          ? t('New Inquiry', 'نیا پیغام')
                          : t('Reviewed', 'جائزہ شدہ')}
                      </span>{' '}
                      · {msg.topic} · {msg.name} (<span dir="ltr">{msg.email}</span>)
                    </div>
                    <p className="text-sm text-[var(--ink)] m-0 leading-relaxed" dir="auto">
                      {msg.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateContactMessageStatus(msg.id, msg.status === 'new' ? 'reviewed' : 'new')
                      }
                      className="bb-btn gh sm"
                    >
                      {msg.status === 'new'
                        ? t('Mark Reviewed', 'جائزہ مکمل نشان زد کریں')
                        : t('Reopen', 'دوبارہ کھولیں')}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteContactMessage(msg.id)}
                      aria-label={t('Delete message', 'پیغام حذف کریں')}
                      className="p-2 rounded-xl bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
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
