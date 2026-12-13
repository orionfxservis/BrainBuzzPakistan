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
      base.push(['questions', 'Question Bank']);
    }
    if (isAdmin || permittedSections.includes('papers')) {
      base.push(['papers', 'Class Papers']);
    }
    if (isAdmin || permittedSections.includes('resources')) {
      base.push(['resources', `Study Resources (${studyResources.length})`]);
    }
    if (isAdmin || permittedSections.includes('blog')) {
      base.push(['blog', `Blog (${blogPosts.length})`]);
    }
    if (isAdmin || permittedSections.includes('grading')) {
      base.push(['grading', `Mark Answers (${attempts.length})`]);
    }
    if (isAdmin) {
      base.push(['teachers', `Teachers & Standards (${teacherAccounts.length})`]);
      base.push([
        'inbox',
        `Contact Inbox (${contactMessages.filter((m) => m.status === 'new').length})`,
      ]);
    }
    return base;
  }, [
    isAdmin,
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

  if (!isTeacherOrAdmin) {
    return (
      <section className="w-full px-4 sm:px-6 lg:px-10 py-12">
        <div className="bb-panel a max-w-md mx-auto text-center space-y-3">
          <div className="text-4xl">🔐</div>
          <h1 className="text-2xl font-extrabold">Teacher &amp; Admin Access Only</h1>
          <p className="text-sm text-[var(--mut)]">
            Ask an administrator to create your Teacher account and assign your teaching standards to enter questions
            and mark answers.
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
      setQError('No standards assigned to your teacher account yet. Contact your Admin.');
      return;
    }

    if (!qText.trim()) {
      setQError('Please enter the question text first.');
      return;
    }

    const enabledOptions = answerSlots.filter((s) => s.enabled);
    if (enabledOptions.length < 2) {
      setQError('Enable at least 2 of the 5 answer checkbox options.');
      return;
    }
    if (enabledOptions.some((o) => !o.text.trim())) {
      setQError(`Fill in text for all ${enabledOptions.length} enabled answer options.`);
      return;
    }
    if (!enabledOptions.some((o) => o.isCorrect)) {
      setQError('Tick the Correct Answer checkbox for at least one enabled option.');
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
      setQMsg(`✓ Question saved with ${enabledOptions.length} enabled answer options for ${qGrade}!`);
    } catch (err) {
      setQError(err instanceof Error ? err.message : 'Unable to save question.');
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
      setRMsg(`✓ Uploaded ${uploaded.fileName} to Firebase Storage.`);
    } catch (err) {
      setRMsg(err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setRUploading(false);
    }
  };

  const handleAddStudyResource = async (e: React.FormEvent) => {
    e.preventDefault();
    setRMsg('');
    if (!rTitle.trim() || rContent.trim().length < 5) {
      setRMsg('Enter a resource title and at least 5 characters of study content.');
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
      setRMsg('✓ Study resource published!');
    } catch (err) {
      setRMsg(err instanceof Error ? err.message : 'Unable to publish study resource.');
    } finally {
      setRSaving(false);
    }
  };

  const handleAddBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setBMsg('');
    if (!bTitle.trim() || bSummary.trim().length < 5 || bContent.trim().length < 10) {
      setBMsg('Enter an article title, summary (5+ chars), and body content (10+ chars).');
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
      setBMsg('✓ Blog article published!');
    } catch (err) {
      setBMsg(err instanceof Error ? err.message : 'Unable to publish article.');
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
      setPMsg('Enter a paper title and at least one question/line.');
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
      setPMsg('✓ Class paper published!');
    } catch (err) {
      setPMsg(err instanceof Error ? err.message : 'Unable to publish paper.');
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
          ? `✓ Grade saved! ${res.emailMessage}`
          : '✓ Grade saved and student report updated!'
      );
      setGradingAttempt(null);
    } catch (err) {
      setGradingMsg(err instanceof Error ? err.message : 'Failed to save grade.');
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
        `✓ Teacher account created for ${tEmail.trim().toLowerCase()} with access to ${tStandards.join(', ')}. They can now sign in and manage their assigned sections.`
      );
      setTName('');
      setTEmail('');
    } catch (err) {
      setTError(err instanceof Error ? err.message : 'Failed to create teacher account.');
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
    setTMsg(`✓ Updated assigned standards & sections for ${editingTeacher.displayName}.`);
  };

  const handleRoleChange = async (uid: string, role: UserRole) => {
    await updateUserRole(uid, role, role === 'teacher' ? ['Grade 9', 'Grade 10'] : undefined);
    setTMsg('✓ User role updated.');
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isAdmin ? 'Admin Studio' : 'Teacher Question & Grading Studio'}
          </h1>
          <p className="a text-sm text-[var(--mut)] mt-1">
            {isAdmin
              ? 'Create teacher accounts, assign standard rights, add 5-option MCQs, and mark student reports.'
              : `Assigned Standards: ${permittedGrades.length ? permittedGrades.join(', ') : 'None assigned yet'}`}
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
          <h2 className="text-xl font-extrabold m-0">No Studio Sections Assigned Yet</h2>
          <p className="text-sm text-[var(--mut)] m-0">
            Ask an administrator to assign your permitted sections in Profile &amp; Language → Manage Users.
          </p>
        </div>
      )}

      {/* TAB 1: QUESTION BANK (5 CHECKBOX ANSWER OPTIONS + ENABLE MARKING) */}
      {tab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddQuestion} className="bb-panel a lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold">Enter Question &amp; Answer Options</h2>
              {!isAdmin && (
                <span className="text-xs font-bold text-[var(--te)]">
                  Standard Scope: {permittedGrades.length ? permittedGrades.join(' · ') : 'Unassigned'}
                </span>
              )}
            </div>

            {!isAdmin && permittedGrades.length === 0 && (
              <div className="p-3.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-xs font-semibold text-rose-500">
                Your teacher account does not have any Standard / Grade assigned yet. Ask the Admin to assign standards in Admin Studio.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Board</label>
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
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Standard / Grade (Assigned Rights)</label>
                <select
                  value={qGrade}
                  onChange={(e) => setQGrade(e.target.value)}
                  disabled={availableQGrades.length === 0}
                  className="bb-input text-sm"
                >
                  {availableQGrades.length === 0 ? (
                    <option value="">No standard assigned</option>
                  ) : (
                    availableQGrades.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Subject</label>
                <select value={qSubject} onChange={(e) => setQSubject(e.target.value)} className="bb-input text-sm">
                  {SUBJECTS.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Difficulty</label>
                <select
                  value={qDifficulty}
                  onChange={(e) => setQDifficulty(e.target.value as Difficulty)}
                  className="bb-input text-sm"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Language</label>
                <select
                  value={qLanguage}
                  onChange={(e) => setQLanguage(e.target.value as QuestionLanguage)}
                  className="bb-input text-sm"
                >
                  <option value="English">English</option>
                  <option value="Urdu">Urdu</option>
                  <option value="Bilingual">Bilingual</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Marks</label>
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
                <label className="block text-xs font-bold mb-1">Chapter / Topic (optional)</label>
                <input
                  type="text"
                  list="chapter-suggestions"
                  value={qChapter}
                  onChange={(e) => setQChapter(e.target.value)}
                  placeholder="e.g. Kinematics & Vectors"
                  className="bb-input text-sm"
                />
                <datalist id="chapter-suggestions">
                  {(CHAPTERS_BY_SUBJECT[qSubject] || []).map((ch) => (
                    <option key={ch} value={ch} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Urdu Question Text (optional bilingual)</label>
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
              <label className="block text-xs font-bold mb-1">Question</label>
              <textarea
                rows={3}
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Type your question here..."
                className="bb-input text-sm"
              />
            </div>

            {/* 5 Answer Checkboxes + Enable Counter */}
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-extrabold">
                    Answer Options ({enabledCount} of 5 Enabled)
                  </div>
                  <div className="text-xs text-[var(--mut)]">
                    Mark how many of the 5 answer checkbox options are enabled, then tick the correct answer(s).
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
                      <span>Enable {String.fromCharCode(65 + idx)}</span>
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
                          ? `Enter Option ${String.fromCharCode(65 + idx)}`
                          : `Option ${String.fromCharCode(65 + idx)} disabled`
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
                        Correct
                      </span>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Detailed Explanation (optional)</label>
                <textarea
                  rows={2}
                  value={qExplanation}
                  onChange={(e) => setQExplanation(e.target.value)}
                  placeholder="Explain why the marked answer(s) are correct..."
                  className="bb-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Urdu Explanation (optional)</label>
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
              <span>{qSaving ? 'Saving...' : 'Save Question & Answers'}</span>
            </button>
          </form>

          <div className="bb-panel a lg:col-span-5 space-y-3 max-h-[820px] overflow-y-auto">
            <h2 className="text-xl font-extrabold">Question Bank ({questions.length})</h2>
            {questions.map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs text-[var(--mut)] font-semibold">
                    <span className="text-[var(--co)] font-bold">{q.board}</span> · {q.grade} · {q.subject} ·{' '}
                    {q.options.length} enabled opts
                  </div>
                  <div className="font-bold text-sm">{q.questionText}</div>
                </div>
                {!q.id.startsWith('seed_') && (
                  <button
                    type="button"
                    onClick={() => deleteQuestion(q.id)}
                    aria-label="Delete question"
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
            <h2 className="text-xl font-extrabold">Publish New Class Paper</h2>
            <div>
              <label className="block text-xs font-bold mb-1">Paper Title</label>
              <input
                type="text"
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                placeholder="e.g. BSEK Grade 10 Physics Annual Paper"
                className="bb-input text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Board</label>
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
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Grade</label>
                <select value={pGrade} onChange={(e) => setPGrade(e.target.value)} className="bb-input text-sm">
                  {availablePGrades.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Subject</label>
                <select value={pSubject} onChange={(e) => setPSubject(e.target.value)} className="bb-input text-sm">
                  {SUBJECTS.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Year</label>
                <input type="text" value={pYear} onChange={(e) => setPYear(e.target.value)} className="bb-input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Type</label>
                <select
                  value={pType}
                  onChange={(e) => setPType(e.target.value as PaperType)}
                  className="bb-input text-sm"
                >
                  <option value="Past Paper">Past Paper</option>
                  <option value="Model Paper">Model Paper</option>
                  <option value="Guess Paper">Guess Paper</option>
                  <option value="Syllabus Guide">Syllabus Guide</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Mins</label>
                <input
                  type="number"
                  value={pDuration}
                  onChange={(e) => setPDuration(Number(e.target.value))}
                  className="bb-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Marks</label>
                <input
                  type="number"
                  value={pTotalMarks}
                  onChange={(e) => setPTotalMarks(Number(e.target.value))}
                  className="bb-input text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Section Heading</label>
              <input
                type="text"
                value={pSecHeading}
                onChange={(e) => setPSecHeading(e.target.value)}
                className="bb-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Instructions</label>
              <input
                type="text"
                value={pSecInst}
                onChange={(e) => setPSecInst(e.target.value)}
                className="bb-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Questions / Topics (one per line)</label>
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
              <span>{pSaving ? 'Publishing...' : 'Publish Class Paper'}</span>
            </button>
          </form>

          <div className="bb-panel a lg:col-span-6 space-y-3 max-h-[760px] overflow-y-auto">
            <h2 className="text-xl font-extrabold">Published Class Papers ({papers.length})</h2>
            {papers.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-[var(--mut)]">
                    <span className="text-[var(--co)] font-bold">{p.board}</span> · {p.grade} · {p.subject} ({p.year})
                  </div>
                  <div className="font-bold text-sm mt-0.5">{p.title}</div>
                </div>
                {!p.id.startsWith('paper_') && (
                  <button
                    type="button"
                    onClick={() => deleteClassPaper(p.id)}
                    aria-label="Delete paper"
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
            <h2 className="text-xl font-extrabold mb-4">Student Quiz Submissions ({attempts.length})</h2>
            {attempts.length === 0 ? (
              <p className="text-sm text-[var(--mut)]">No student quiz submissions recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {attempts.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="text-xs text-[var(--mut)] font-semibold">
                        <strong className="text-[var(--ink)]">{a.studentName}</strong> · {a.board} · {a.subject} ·{' '}
                        <span className={a.teacherReviewed ? 'text-emerald-500' : 'text-[var(--co)]'}>
                          {a.teacherReviewed ? 'Reviewed' : 'Pending Review'}
                        </span>
                      </div>
                      <div className="font-extrabold">{a.title}</div>
                      <div className="text-xs text-[var(--mut)] tabular-nums">
                        Score: {a.teacherReviewed ? a.teacherMarks : a.autoScore}/{a.maxScore} ({a.percentage}%) · Parent:{' '}
                        {a.parentEmail || 'Not set'}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => openGrading(a)} className="bb-btn sm">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Mark Answers</span>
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
                    Marking: {gradingAttempt.studentName} — {gradingAttempt.title}
                  </h3>
                  <p className="text-xs text-[var(--mut)]">
                    Toggle per-question marks below or set final teacher score &amp; feedback.
                  </p>
                </div>
                <button type="button" onClick={() => setGradingAttempt(null)} className="bb-btn gh sm">
                  Cancel
                </button>
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {gradingItems.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex-1 min-w-[240px]">
                      <div className="font-bold text-sm">
                        {idx + 1}. {it.questionText}
                      </div>
                      <div className="text-xs text-[var(--mut)] mt-1">
                        Selected:{' '}
                        {it.selectedIndices.map((s) => it.options[s]?.text).filter(Boolean).join(', ') || 'None'} ·
                        Correct: {it.correctIndices.map((c) => it.options[c]?.text).filter(Boolean).join(', ')}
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
                    Final Teacher Marks (max {gradingAttempt.maxScore})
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
                  <label className="block text-xs font-bold mb-1">Teacher Feedback / Remarks</label>
                  <input
                    type="text"
                    value={gradingFeedback}
                    onChange={(e) => setGradingFeedback(e.target.value)}
                    placeholder="Great conceptual clarity! Review formula derivation..."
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
                    <Mail className="w-4 h-4 inline mr-1 text-[var(--te)]" />
                    Send parent grade email notification to {gradingAttempt.parentEmail}
                  </span>
                </label>
              )}

              <button type="button" onClick={saveGrade} disabled={gradingSaving} className="bb-btn sm">
                {gradingSaving ? 'Saving Grade...' : 'Post Final Grade & Update Report'}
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
                <h2 className="text-xl font-extrabold">Create Teacher Account &amp; Assign Standards</h2>
              </div>
              <p className="text-xs text-[var(--mut)]">
                Enter the teacher&apos;s Google email and tick which standards/grades they are authorized to enter
                questions for. When they sign in, their Teacher dashboard activates automatically.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Teacher Full Name</label>
                  <input
                    type="text"
                    required
                    value={tName}
                    onChange={(e) => setTName(e.target.value)}
                    placeholder="e.g. Prof. Ayesha Khan"
                    className="bb-input text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Teacher Google Email</label>
                  <input
                    type="email"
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
                    Assign Standards / Grades ({tStandards.length} selected)
                  </label>
                  <div className="flex gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setTStandards([...ALL_GRADES])}
                      className="font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => setTStandards([])}
                      className="font-bold text-[var(--mut)] bg-transparent border-0 cursor-pointer"
                    >
                      Clear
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
                      <span>{std}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">Allowed Boards</label>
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
                        <span>{b.shortName}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">Allowed Studio Sections ({tSections.length}/5)</label>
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
                        <span>{sec.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {tError && <p className="text-xs font-bold text-rose-500">{tError}</p>}
              {tMsg && <p className="text-xs font-bold text-emerald-500">{tMsg}</p>}

              <button type="submit" disabled={tSaving} className="bb-btn sm">
                <ShieldCheck className="w-4 h-4" />
                <span>{tSaving ? 'Creating Account...' : 'Create Teacher & Assign Standards'}</span>
              </button>
            </form>

            {/* Existing Teacher Accounts List */}
            <div className="bb-panel a lg:col-span-6 space-y-3">
              <h2 className="text-xl font-extrabold">Teacher Accounts &amp; Standard Rights ({teacherAccounts.length})</h2>
              {teacherAccounts.length === 0 ? (
                <p className="text-sm text-[var(--mut)]">
                  No teacher accounts created yet. Use the form to create a teacher account and assign their standards.
                </p>
              ) : (
                <div className="space-y-3 max-h-[460px] overflow-y-auto">
                  {teacherAccounts.map((t) => (
                    <div
                      key={t.email}
                      className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-extrabold text-sm">{t.displayName}</div>
                          <div className="text-xs text-[var(--mut)]">{t.email}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTeacher(t);
                              setEditStandards([...t.allowedStandards]);
                              setEditTeacherSections(
                                t.allowedSections?.length ? [...t.allowedSections] : [...ALL_TEACHER_SECTIONS]
                              );
                            }}
                            className="bb-btn gh sm text-xs py-1 px-3"
                          >
                            Edit Rights
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTeacherAccount(t.email)}
                            aria-label="Delete teacher account"
                            className="p-2 rounded-xl bg-rose-500/15 text-rose-500 border-0 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="text-xs text-[var(--te)] font-semibold">
                        Standards: {t.allowedStandards.join(', ')}
                        {t.allowedSections?.length ? ` · Sections: ${t.allowedSections.join(', ')}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {editingTeacher && (
                <div className="p-4 rounded-2xl border border-[var(--co)] bg-[var(--surface)] space-y-3">
                  <div className="font-bold text-sm">
                    Edit Rights &amp; Standards for {editingTeacher.displayName}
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
                        <span>{sec.label}</span>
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
                        <span>{std}</span>
                      </label>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={handleSaveEditedTeacher} className="bb-btn sm">
                      Save Rights
                    </button>
                    <button type="button" onClick={() => setEditingTeacher(null)} className="bb-btn gh sm">
                      Cancel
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
                <h2 className="text-xl font-extrabold">Signed-In Users ({allUsers.length})</h2>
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
                        {u.email} · {u.allowedStandards?.length ? `Standards: ${u.allowedStandards.join(', ')}` : u.board}
                      </div>
                    </div>
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                      className="bb-input text-xs w-auto py-1.5 px-3"
                    >
                      <option value="student">Student</option>
                      <option value="teacher">Teacher</option>
                      <option value="parent">Parent</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="bb-panel a space-y-3">
              <h2 className="text-xl font-extrabold">Parent Notification Audit Log ({notifications.length})</h2>
              {notifications.length === 0 ? (
                <p className="text-sm text-[var(--mut)]">No parent grade notifications dispatched yet.</p>
              ) : (
                <div className="space-y-2.5 max-h-[360px] overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong>{n.studentName}</strong>
                        <span className="font-bold text-[var(--te)]">{n.deliveryStatus}</span>
                      </div>
                      <div className="text-[var(--mut)]">
                        To: {n.parentEmail} · {n.quizTitle} · {n.scoreText}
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
            <h2 className="text-xl font-extrabold m-0">Publish Study Resource / Notes</h2>
            <div>
              <label className="block text-xs font-bold mb-1">Resource Title</label>
              <input
                type="text"
                value={rTitle}
                onChange={(e) => setRTitle(e.target.value)}
                placeholder="e.g. FSc Part I Physics Thermodynamics Formula Sheet"
                className="bb-input text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Board</label>
                <select value={rBoard} onChange={(e) => setRBoard(e.target.value)} className="bb-input text-sm">
                  {BOARDS.map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Grade</label>
                <select value={rGrade} onChange={(e) => setRGrade(e.target.value)} className="bb-input text-sm">
                  {getGradesForBoard(rBoard).map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Subject</label>
                <select value={rSubject} onChange={(e) => setRSubject(e.target.value)} className="bb-input text-sm">
                  {SUBJECTS.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Type</label>
                <select
                  value={rType}
                  onChange={(e) => setRType(e.target.value as ResourceType)}
                  className="bb-input text-sm"
                >
                  <option value="Notes">Notes</option>
                  <option value="Study Guide">Study Guide</option>
                  <option value="Formula Sheet">Formula Sheet</option>
                  <option value="Past Paper">Past Paper</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Language</label>
                <select
                  value={rLanguage}
                  onChange={(e) => setRLanguage(e.target.value as QuestionLanguage)}
                  className="bb-input text-sm"
                >
                  <option value="English">English</option>
                  <option value="Urdu">Urdu</option>
                  <option value="Bilingual">Bilingual</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Chapter (optional)</label>
                <input
                  type="text"
                  value={rChapter}
                  onChange={(e) => setRChapter(e.target.value)}
                  placeholder="Chapter name"
                  className="bb-input text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Notes / Study Content</label>
              <textarea
                rows={5}
                value={rContent}
                onChange={(e) => setRContent(e.target.value)}
                placeholder="Write concise notes, definitions, formulas, or exam tips..."
                className="bb-input text-sm"
              />
            </div>

            <div className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold">
                <FileUp className="w-4 h-4 text-[var(--te)]" />
                <span>Optional PDF / Document Attachment (Firebase Storage, max 10 MB)</span>
              </label>
              <input
                type="file"
                accept=".pdf,.txt,.png,.jpg,.jpeg,.webp"
                onChange={handleResourceUpload}
                disabled={rUploading}
                className="text-xs block w-full"
              />
              {rFileName && (
                <div className="text-xs font-bold text-emerald-500">Attached: {rFileName}</div>
              )}
            </div>

            {rMsg && <p className="text-xs font-bold text-[var(--te)] m-0">{rMsg}</p>}

            <button type="submit" disabled={rSaving || rUploading} className="bb-btn sm">
              <Plus className="w-4 h-4" />
              <span>{rSaving ? 'Publishing...' : 'Publish Study Resource'}</span>
            </button>
          </form>

          <div className="bb-panel a lg:col-span-6 space-y-3 max-h-[760px] overflow-y-auto">
            <h2 className="text-xl font-extrabold m-0">Study Resources ({studyResources.length})</h2>
            {studyResources.map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-[var(--mut)]">
                    <span className="text-[var(--co)] font-bold">{r.resourceType}</span> · {r.board} · {r.grade} ·{' '}
                    {r.subject}
                  </div>
                  <div className="font-bold text-sm mt-0.5">{r.title}</div>
                </div>
                {!r.id.startsWith('res_') && (
                  <button
                    type="button"
                    onClick={() => deleteStudyResource(r.id)}
                    aria-label="Delete study resource"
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
              <h2 className="text-xl font-extrabold m-0">Publish Educational Article</h2>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Article Title</label>
              <input
                type="text"
                value={bTitle}
                onChange={(e) => setBTitle(e.target.value)}
                placeholder="e.g. Federal Board 2026 Mathematics Paper Pattern Tips"
                className="bb-input text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Category</label>
                <select
                  value={bCategory}
                  onChange={(e) => setBCategory(e.target.value as BlogCategory)}
                  className="bb-input text-sm"
                >
                  <option value="Study Guide">Study Guide</option>
                  <option value="Exam Alert">Exam Alert</option>
                  <option value="Syllabus Update">Syllabus Update</option>
                  <option value="Success Tips">Success Tips</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Language</label>
                <select
                  value={bLanguage}
                  onChange={(e) => setBLanguage(e.target.value as QuestionLanguage)}
                  className="bb-input text-sm"
                >
                  <option value="English">English</option>
                  <option value="Urdu">Urdu</option>
                  <option value="Bilingual">Bilingual</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Summary</label>
              <input
                type="text"
                value={bSummary}
                onChange={(e) => setBSummary(e.target.value)}
                placeholder="Short 1–2 sentence preview..."
                className="bb-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Full Article Body</label>
              <textarea
                rows={6}
                value={bContent}
                onChange={(e) => setBContent(e.target.value)}
                placeholder="Write the full educational article or announcement..."
                className="bb-input text-sm"
              />
            </div>

            {bMsg && <p className="text-xs font-bold text-[var(--te)] m-0">{bMsg}</p>}

            <button type="submit" disabled={bSaving} className="bb-btn sm">
              <Plus className="w-4 h-4" />
              <span>{bSaving ? 'Publishing...' : 'Publish Article'}</span>
            </button>
          </form>

          <div className="bb-panel a lg:col-span-6 space-y-3 max-h-[760px] overflow-y-auto">
            <h2 className="text-xl font-extrabold m-0">Published Blog Articles ({blogPosts.length})</h2>
            {blogPosts.map((post) => (
              <div
                key={post.id}
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-[var(--mut)]">
                    <span className="text-[var(--co)] font-bold">{post.category}</span> · {post.language} ·{' '}
                    {post.authorName}
                  </div>
                  <div className="font-bold text-sm mt-0.5">{post.title}</div>
                </div>
                {!post.id.startsWith('blog_') && (
                  <button
                    type="button"
                    onClick={() => deleteBlogPost(post.id)}
                    aria-label="Delete blog post"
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
              Student Support &amp; Contact Inbox ({contactMessages.length})
            </h2>
          </div>

          {contactMessages.length === 0 ? (
            <p className="text-sm text-[var(--mut)] m-0">
              No student contact messages received yet. Submissions from the Contact Us form appear here automatically.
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
                        {msg.status === 'new' ? 'New Inquiry' : 'Reviewed'}
                      </span>{' '}
                      · {msg.topic} · {msg.name} ({msg.email})
                    </div>
                    <p className="text-sm text-[var(--ink)] m-0 leading-relaxed">{msg.message}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateContactMessageStatus(msg.id, msg.status === 'new' ? 'reviewed' : 'new')
                      }
                      className="bb-btn gh sm"
                    >
                      {msg.status === 'new' ? 'Mark Reviewed' : 'Reopen'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteContactMessage(msg.id)}
                      aria-label="Delete message"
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
