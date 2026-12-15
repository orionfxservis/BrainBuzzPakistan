import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Bookmark, CheckCircle2, Eye, EyeOff, Flag, Play, RotateCcw, Search, X } from 'lucide-react';
import { ALL_GRADES, BOARDS, SUBJECTS, getGradesForBoard } from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { isUrduText, useLanguage } from '../context/LanguageContext';
import { trBoard, trDifficulty, trGrade, trQuestionLang, trSubject } from '../lib/i18n';
import type { Question, QuestionLanguage } from '../types';

interface McqsPageProps {
  initialSearch?: string;
  initialBoard?: string;
  initialGrade?: string;
  initialSubject?: string;
  onStartQuiz: (config: { board?: string; subject?: string; grade?: string; count: number; title: string }) => void;
}

type SortOption = 'newest' | 'oldest' | 'easy-hard' | 'hard-easy' | 'subject' | 'marks';

const MCQS_PAGE_SIZE = 40;

const SINDH_SUBJECTS_BY_GRADE: Record<string, string[]> = {
  'Grade 9': [
    'Biology',
    'Physics',
    'Chemistry',
    'Mathematics',
    'English',
    'Islamic Studies',
  ],
  'Grade 10': [
    'English',
    'Chemistry',
    'Biology',
    'Physics',
    'Mathematics',
    'Pakistan Studies',
  ],
};

const DIFFICULTY_RANK: Record<string, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

function getTimestampMillis(ts: unknown): number {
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

function getQuestionLanguage(q: Question): QuestionLanguage {
  if (q.language) return q.language;
  if (q.urduQuestionText) return 'Bilingual';
  const hasUrduScript =
    /[\u0600-\u06FF]/.test(q.questionText) || q.options.some((o) => /[\u0600-\u06FF]/.test(o.text));
  return hasUrduScript ? 'Urdu' : 'English';
}

export const McqsPage: React.FC<McqsPageProps> = ({
  initialSearch = '',
  initialBoard = '',
  initialGrade = '',
  initialSubject = '',
  onStartQuiz,
}) => {
  const { user, profile, loginWithGoogle } = useAuth();
  const { questions, bookmarks, toggleBookmark, submitContactMessage } = useData();
  const { t, isUrdu } = useLanguage();

  const [search, setSearch] = useState(initialSearch);
  const [boardScope, setBoardScope] = useState(initialBoard);
  const [gradeScope, setGradeScope] = useState(initialGrade);
  const [subject, setSubject] = useState(initialSubject);
  const [chapter, setChapter] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [language, setLanguage] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [page, setPage] = useState(1);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [revealAll, setRevealAll] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState('');

  const [reportingItem, setReportingItem] = useState<{ question: Question; number: number } | null>(null);
  const [reportReasons, setReportReasons] = useState<string[]>([]);
  const [showReportNote, setShowReportNote] = useState(false);
  const [reportDetails, setReportDetails] = useState('');
  const [reportName, setReportName] = useState('');
  const [reportEmail, setReportEmail] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportSuccess, setReportSuccess] = useState('');

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    setBoardScope(initialBoard);
  }, [initialBoard]);

  useEffect(() => {
    setGradeScope(initialGrade);
  }, [initialGrade]);

  useEffect(() => {
    setSubject(initialSubject);
  }, [initialSubject]);

  const bookmarkedSet = useMemo(() => {
    return new Set(bookmarks.map((b) => b.questionId));
  }, [bookmarks]);

  const gradeOptions = useMemo(
    () => (boardScope ? getGradesForBoard(boardScope) : ALL_GRADES),
    [boardScope]
  );

  const subjectOptions = useMemo(() => {
    if (boardScope === 'Sindh Board' && SINDH_SUBJECTS_BY_GRADE[gradeScope]) {
      return SINDH_SUBJECTS_BY_GRADE[gradeScope];
    }
    const scoped = questions.filter((q) => {
      if (boardScope && q.board !== boardScope) return false;
      if (gradeScope && q.grade !== gradeScope) return false;
      return true;
    });
    const present = new Set<string>();
    scoped.forEach((q) => {
      if (q.subject) present.add(q.subject);
    });
    if (!boardScope && !gradeScope) {
      SUBJECTS.forEach((s) => present.add(s.name));
    }
    const canonicalOrder = SUBJECTS.map((s) => s.name);
    const ordered = canonicalOrder.filter((name) => present.has(name));
    present.forEach((name) => {
      if (!ordered.includes(name)) ordered.push(name);
    });
    return ordered;
  }, [questions, boardScope, gradeScope]);

  const chapterOptions = useMemo(() => {
    const ordered: string[] = [];
    const seen = new Set<string>();
    questions.forEach((q) => {
      if (!q.chapter) return;
      if (boardScope && q.board !== boardScope) return;
      if (gradeScope && q.grade !== gradeScope) return;
      if (subject && q.subject !== subject) return;
      if (!seen.has(q.chapter)) {
        seen.add(q.chapter);
        ordered.push(q.chapter);
      }
    });
    const idxMap = new Map(ordered.map((ch, idx) => [ch, idx]));
    return ordered.sort((a, b) => {
      const ma = a.match(/^(?:Ch|Unit)\s+(\d+)/i);
      const mb = b.match(/^(?:Ch|Unit)\s+(\d+)/i);
      if (ma && mb) return parseInt(ma[1], 10) - parseInt(mb[1], 10);
      return (idxMap.get(a) ?? 0) - (idxMap.get(b) ?? 0);
    });
  }, [questions, boardScope, gradeScope, subject]);

  const handleBoardChange = (nextBoard: string) => {
    setBoardScope(nextBoard);
    const validGrades = nextBoard ? getGradesForBoard(nextBoard) : ALL_GRADES;
    const nextGrade = gradeScope && validGrades.includes(gradeScope) ? gradeScope : '';
    if (nextGrade !== gradeScope) setGradeScope(nextGrade);
    const validSubjects =
      nextBoard === 'Sindh Board' && SINDH_SUBJECTS_BY_GRADE[nextGrade]
        ? new Set(SINDH_SUBJECTS_BY_GRADE[nextGrade])
        : new Set(
            questions
              .filter((q) => (!nextBoard || q.board === nextBoard) && (!nextGrade || q.grade === nextGrade))
              .map((q) => q.subject)
          );
    if (subject && !validSubjects.has(subject)) {
      setSubject('');
    }
    setChapter('');
  };

  const handleGradeChange = (nextGrade: string) => {
    setGradeScope(nextGrade);
    const validSubjects =
      boardScope === 'Sindh Board' && SINDH_SUBJECTS_BY_GRADE[nextGrade]
        ? new Set(SINDH_SUBJECTS_BY_GRADE[nextGrade])
        : new Set(
            questions
              .filter((q) => (!boardScope || q.board === boardScope) && (!nextGrade || q.grade === nextGrade))
              .map((q) => q.subject)
          );
    if (subject && !validSubjects.has(subject)) {
      setSubject('');
    }
    setChapter('');
  };

  const handleSubjectChange = (nextSubject: string) => {
    setSubject(nextSubject);
    setChapter('');
  };

  const filtered = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    const list = questions.filter((item) => {
      if (boardScope && item.board !== boardScope) return false;
      if (gradeScope && item.grade !== gradeScope) return false;
      if (subject && item.subject !== subject) return false;
      if (chapter && (item.chapter || '') !== chapter) return false;
      if (difficulty && item.difficulty !== difficulty) return false;
      if (language) {
        const qLang = getQuestionLanguage(item);
        if (qLang !== language) return false;
      }
      if (qLower) {
        const matchText =
          item.questionText.toLowerCase().includes(qLower) ||
          (item.urduQuestionText || '').toLowerCase().includes(qLower) ||
          (item.chapter || '').toLowerCase().includes(qLower) ||
          item.subject.toLowerCase().includes(qLower) ||
          item.board.toLowerCase().includes(qLower) ||
          item.grade.toLowerCase().includes(qLower) ||
          item.explanation.toLowerCase().includes(qLower) ||
          item.options.some((opt) => opt.text.toLowerCase().includes(qLower));
        if (!matchText) return false;
      }
      return true;
    });

    const withIndex = list.map((item, idx) => ({ item, idx }));
    withIndex.sort((a, b) => {
      switch (sortBy) {
        case 'oldest': {
          const diff = getTimestampMillis(a.item.createdAt) - getTimestampMillis(b.item.createdAt);
          return diff !== 0 ? diff : b.idx - a.idx;
        }
        case 'easy-hard': {
          const diff = (DIFFICULTY_RANK[a.item.difficulty] || 2) - (DIFFICULTY_RANK[b.item.difficulty] || 2);
          return diff !== 0 ? diff : a.idx - b.idx;
        }
        case 'hard-easy': {
          const diff = (DIFFICULTY_RANK[b.item.difficulty] || 2) - (DIFFICULTY_RANK[a.item.difficulty] || 2);
          return diff !== 0 ? diff : a.idx - b.idx;
        }
        case 'subject': {
          const diff = a.item.subject.localeCompare(b.item.subject);
          return diff !== 0 ? diff : a.idx - b.idx;
        }
        case 'marks': {
          const diff = b.item.marks - a.item.marks;
          return diff !== 0 ? diff : a.idx - b.idx;
        }
        case 'newest':
        default: {
          const diff = getTimestampMillis(b.item.createdAt) - getTimestampMillis(a.item.createdAt);
          return diff !== 0 ? diff : a.idx - b.idx;
        }
      }
    });

    return withIndex.map((entry) => entry.item);
  }, [questions, search, boardScope, gradeScope, subject, chapter, difficulty, language, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [search, boardScope, gradeScope, subject, chapter, difficulty, language, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / MCQS_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStartIdx = (safePage - 1) * MCQS_PAGE_SIZE;
  const paginatedQuestions = useMemo(
    () => filtered.slice(pageStartIdx, pageStartIdx + MCQS_PAGE_SIZE),
    [filtered, pageStartIdx]
  );

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleRevealAll = () => {
    const next = !revealAll;
    setRevealAll(next);
    if (!next) {
      setRevealedIds({});
    }
  };

  const handleBookmark = async (q: Question) => {
    if (!user) {
      setBookmarkNote(
        t(
          'Please sign in with Google to save MCQs to your Student Bookmarks.',
          'اپنے بُک مارکس میں MCQs محفوظ کرنے کے لیے براہ کرم سائن ان کریں۔'
        )
      );
      return;
    }
    setBookmarkNote('');
    try {
      const added = await toggleBookmark(q);
      setBookmarkNote(
        added
          ? t('Saved to your Dashboard Bookmarks.', 'آپ کے ڈیش بورڈ بُک مارکس میں محفوظ ہو گیا۔')
          : t('Removed from Bookmarks.', 'بُک مارکس سے ہٹا دیا گیا۔')
      );
    } catch (err) {
      setBookmarkNote(
        err instanceof Error
          ? err.message
          : t('Unable to update bookmark.', 'بُک مارک اپڈیٹ نہیں ہو سکا۔')
      );
    }
  };

  const REPORT_REASON_OPTIONS = [
    { key: 'Question is wrong', ur: 'سوال غلط ہے' },
    { key: 'Wrong answer', ur: 'جواب غلط ہے' },
    { key: 'Wrong explanation', ur: 'وضاحت غلط ہے' },
    { key: 'Confusing options', ur: 'مبہم آپشنز' },
    { key: 'Duplicate', ur: 'دوہرا سوال' },
    { key: 'Outdated', ur: 'پرانا نصاب' },
    { key: 'Other', ur: 'دیگر' },
  ];

  const openReportModal = (question: Question, number: number) => {
    setReportingItem({ question, number });
    setReportReasons([]);
    setShowReportNote(false);
    setReportDetails('');
    setReportName(profile?.displayName || user?.displayName || '');
    setReportEmail(user?.email || '');
    setReportError('');
    setReportSuccess('');
  };

  const toggleReportReason = (reason: string) => {
    setReportReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]
    );
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingItem || reportReasons.length === 0) return;
    setReportError('');
    setReportSubmitting(true);

    const { question, number } = reportingItem;
    const reporterName =
      (reportName.trim() || profile?.displayName || user?.displayName || 'Guest Student').slice(0, 120);
    const reporterEmail =
      (reportEmail.trim() || user?.email || 'guest@brainbuzzpakistan.app').slice(0, 254);
    if (reporterEmail.length < 3 || !reporterEmail.includes('@')) {
      setReportError(t('Please enter a valid email address or leave it blank.', 'براہ کرم درست ای میل درج کریں یا خالی چھوڑ دیں۔'));
      setReportSubmitting(false);
      return;
    }

    const composedMessage = [
      `MCQ #${number} (ID: ${question.id})`,
      `Section: ${question.board} · ${question.grade} · ${question.subject}${question.chapter ? ` · ${question.chapter}` : ''}`,
      `Issues: ${reportReasons.join(', ')}`,
      `Question: ${question.questionText.slice(0, 350)}`,
      reportDetails.trim() ? `Note: ${reportDetails.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 2000);

    try {
      await submitContactMessage({
        name: reporterName,
        email: reporterEmail,
        topic: 'MCQ Problem Report',
        message: composedMessage,
      });
      setReportSuccess(t('Thank you! Your report has been sent for review.', 'شکریہ! آپ کی رپورٹ جائزے کے لیے ارسال کر دی گئی ہے۔'));
      setTimeout(() => {
        setReportingItem(null);
        setReportSuccess('');
      }, 1400);
    } catch (err) {
      setReportError(err instanceof Error ? err.message : t('Unable to submit report right now.', 'اس وقت رپورٹ ارسال نہیں ہو سکی۔'));
    } finally {
      setReportSubmitting(false);
    }
  };

  const hasActiveFilters = Boolean(
    search || boardScope || gradeScope || subject || chapter || difficulty || language || sortBy !== 'newest'
  );

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t('MCQs Bank & Answers', 'MCQs بینک اور تفصیلی جوابات')}
          </h1>
          <p className="a text-[var(--mut)] mt-1">
            {t(
              'All questions & detailed answers across Sindh, Federal, Punjab, O/A Level, AKU-EB, CSS & NCCIA sections.',
              'سندھ، فیڈرل، پنجاب، او/اے لیول، آغا خان، سی ایس ایس اور این سی سی آئی اے کے تمام سوالات اور جوابات۔'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleRevealAll}
            className="bb-btn gh sm"
            disabled={filtered.length === 0}
          >
            {revealAll ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{revealAll ? t('Hide All Answers', 'جوابات چھپائیں') : t('Show All Answers', 'تمام جوابات دکھائیں')}</span>
          </button>

          <button
            type="button"
              onClick={() =>
                onStartQuiz({
                  board: boardScope || undefined,
                  grade: gradeScope || undefined,
                  subject: subject || undefined,
                  count: Math.min(20, Math.max(5, filtered.length || 10)),
                  title: `${boardScope ? trBoard(boardScope, isUrdu) : t('All Sections', 'تمام سیکشنز')} · ${
                    subject ? trSubject(subject, isUrdu) : t('Mixed Subjects', 'مخلوط مضامین')
                  } ${t('Quiz', 'کوئز')}`,
                })
              }
              className="bb-btn sm"
              disabled={filtered.length === 0}
            >
              <Play className="w-4 h-4" />
              <span>
                {t(`Quiz Filtered (${filtered.length})`, `فلٹر شدہ کوئز (${filtered.length})`)}
              </span>
            </button>
          </div>
        </div>

        {/* Search and Filters Panel */}
        <div className="bb-panel a mb-7 p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* 1. Search bar */}
            <div>
              <label htmlFor="mcq-search" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
                {t('Search', 'تلاش کریں')}
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--mut)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="mcq-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t(
                    'Search questions, chapters, options, or topics...',
                    'سوالات، ابواب، آپشنز یا موضوعات تلاش کریں...'
                  )}
                  className="bb-input ps-10 text-sm"
                />
              </div>
            </div>

            {/* 2. Exam Category (All Boards) */}
            <div>
              <label htmlFor="mcq-board" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
                {t('Exam Category', 'امتحانی کیٹیگری')}
              </label>
              <select
                id="mcq-board"
                aria-label={t('Filter by board section', 'بورڈ کے لحاظ سے فلٹر کریں')}
                value={boardScope}
                onChange={(e) => handleBoardChange(e.target.value)}
                className="bb-input text-sm"
              >
                <option value="">{t('All Boards', 'تمام بورڈز')}</option>
                {BOARDS.map((b) => (
                  <option key={b.name} value={b.name}>
                    {trBoard(b.name, isUrdu)}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Class / Level *Required */}
            <div>
              <label htmlFor="mcq-grade" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
                <span>{t('Class / Level', 'جماعت / لیول')}</span>
                <span className="text-[var(--co)] ms-1 font-extrabold">{t('*Required', '*لازمی')}</span>
              </label>
              <select
                id="mcq-grade"
                aria-label={t('Filter by class or grade', 'جماعت کے لحاظ سے فلٹر کریں')}
                value={gradeScope}
                onChange={(e) => handleGradeChange(e.target.value)}
                className="bb-input text-sm"
              >
                <option value="">{t('Select Class / Level', 'جماعت / لیول منتخب کریں')}</option>
                {gradeOptions.map((g) => (
                  <option key={g} value={g}>
                    {trGrade(g, isUrdu)}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. Subject *Required */}
            <div>
              <label htmlFor="mcq-subject" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
                <span>{t('Subject', 'مضمون')}</span>
                <span className="text-[var(--co)] ms-1 font-extrabold">{t('*Required', '*لازمی')}</span>
              </label>
              <select
                id="mcq-subject"
                value={subject}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="bb-input text-sm"
              >
                <option value="">{t('Select Subject', 'مضمون منتخب کریں')}</option>
                {subjectOptions.map((s) => (
                  <option key={s} value={s}>
                    {boardScope === 'Sindh Board' && s === 'Islamic Studies' && !isUrdu
                      ? 'Islamiat'
                      : trSubject(s, isUrdu)}
                  </option>
                ))}
              </select>
            </div>

            {/* 5. Chapter / Unit *Required */}
            <div>
              <label htmlFor="mcq-chapter" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
                <span>{t('Chapter / Unit', 'باب / یونٹ')}</span>
                <span className="text-[var(--co)] ms-1 font-extrabold">{t('*Required', '*لازمی')}</span>
              </label>
              <select
                id="mcq-chapter"
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                className="bb-input text-sm"
              >
                <option value="">{t('Select Chapter / Unit', 'باب / یونٹ منتخب کریں')}</option>
                {chapterOptions.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>

            {/* 6. Difficulty */}
            <div>
              <label htmlFor="mcq-difficulty" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
                {t('Difficulty', 'مشکل کی سطح')}
              </label>
              <select
                id="mcq-difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="bb-input text-sm"
              >
                <option value="">{t('Any Difficulty', 'تمام سطحیں')}</option>
                <option value="Easy">{t('Easy', 'آسان')}</option>
                <option value="Medium">{t('Medium', 'درمیانہ')}</option>
                <option value="Hard">{t('Hard', 'مشکل')}</option>
              </select>
            </div>

            {/* 7. Language */}
            <div>
              <label htmlFor="mcq-language" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
                {t('Language', 'زبان')}
              </label>
              <select
                id="mcq-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bb-input text-sm"
              >
                <option value="">{t('Any Language', 'کوئی بھی زبان')}</option>
                <option value="English">{t('English', 'انگریزی')}</option>
                <option value="Urdu">{t('Urdu', 'اردو')}</option>
                <option value="Bilingual">{t('Bilingual', 'دو لسانی')}</option>
              </select>
            </div>

            {/* 8. Sort */}
            <div>
              <label htmlFor="mcq-sort" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
                {t('Sort', 'ترتیب')}
              </label>
              <select
                id="mcq-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bb-input text-sm"
              >
                <option value="newest">{t('Latest / Newest First', 'تازہ ترین پہلے')}</option>
                <option value="oldest">{t('Oldest First', 'پرانے پہلے')}</option>
                <option value="easy-hard">{t('Difficulty (Easy → Hard)', 'سطح (آسان ← مشکل)')}</option>
                <option value="hard-easy">{t('Difficulty (Hard → Easy)', 'سطح (مشکل ← آسان)')}</option>
                <option value="subject">{t('Subject (A–Z)', 'مضمون کے لحاظ سے')}</option>
                <option value="marks">{t('Highest Marks', 'زیادہ نمبر')}</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--ln)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--mut)]">
            <div className="flex flex-wrap items-center gap-2">
              {filtered.length > 0 ? (
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-extrabold tabular-nums border border-[var(--te)]/45 bg-[var(--te)]/10 text-[#0c7269] dark:text-[#2dd4bf]">
                  {t(
                    `Questions ${pageStartIdx + 1}-${Math.min(pageStartIdx + MCQS_PAGE_SIZE, filtered.length)} of ${filtered.length} (Page ${safePage}/${totalPages})`,
                    `سوالات ${pageStartIdx + 1}-${Math.min(pageStartIdx + MCQS_PAGE_SIZE, filtered.length)} از ${filtered.length} (صفحہ ${safePage}/${totalPages})`
                  )}
                </span>
              ) : (
                <span className="tabular-nums font-semibold">
                  {t('Showing', 'دکھائے جا رہے ہیں:')}{' '}
                  <strong className="text-[var(--ink)]">0</strong>{' '}
                  {t(`of ${questions.length} MCQs across all sections`, `کل ${questions.length} سوالات میں سے`)}
                </span>
              )}
              {boardScope && (
                <button
                  type="button"
                  onClick={() => handleBoardChange('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--surface-soft)] text-[var(--co)] font-bold border border-[var(--ln)] cursor-pointer"
                >
                  <span>
                    {t('Board:', 'بورڈ:')} {trBoard(boardScope, isUrdu)}
                  </span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {gradeScope && (
                <button
                  type="button"
                  onClick={() => handleGradeChange('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--surface-soft)] text-[var(--te)] font-bold border border-[var(--ln)] cursor-pointer"
                >
                  <span>
                    {t('Class:', 'جماعت:')} {trGrade(gradeScope, isUrdu)}
                  </span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {chapter && (
                <button
                  type="button"
                  onClick={() => setChapter('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--surface-soft)] text-[var(--ink)] font-bold border border-[var(--ln)] cursor-pointer"
                >
                  <span>
                    {t('Chapter:', 'باب:')} {chapter}
                  </span>
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setBoardScope('');
                  setGradeScope('');
                  setSubject('');
                  setChapter('');
                  setDifficulty('');
                  setLanguage('');
                  setSortBy('newest');
                }}
                className="inline-flex items-center gap-1 font-bold text-[var(--co)] bg-transparent border-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('Reset Filters', 'فلٹرز صاف کریں')}</span>
              </button>
            )}
          </div>

          {bookmarkNote && (
            <div className="text-xs font-bold text-[var(--co)]">{bookmarkNote}</div>
          )}
        </div>

        {/* All Sections Questions & Answers List */}
        {filtered.length === 0 ? (
          <div className="bb-panel a text-center py-12">
            <p className="text-lg font-bold">
              {t('No MCQs match those filters yet.', 'ان فلٹرز کے مطابق کوئی MCQ نہیں ملا۔')}
            </p>
            <p className="text-sm text-[var(--mut)] mt-1">
              {t(
                'Try clearing a filter or switching Language / Difficulty level back to Any.',
                'کوئی فلٹر ہٹائیں یا زبان/سطح کو دوبارہ "تمام" پر سیٹ کریں۔'
              )}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              {paginatedQuestions.map((q, idx) => {
                const displayNumber = pageStartIdx + idx + 1;
                const revealed = revealAll || Boolean(revealedIds[q.id]);
                const boardColor = BOARDS.find((b) => b.name === q.board)?.color || '#0fb5a8';
                const qLang = getQuestionLanguage(q);
                const safeId = q.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
                const isBookmarked = bookmarkedSet.has(safeId);
                const showUrduPrompt = isUrdu && Boolean(q.urduQuestionText);
                const displayPrompt = showUrduPrompt ? q.urduQuestionText! : q.questionText;

            return (
              <div
                key={q.id}
                className="bb-card a flex flex-col"
                style={{ '--c': boardColor, padding: '18px 20px' } as React.CSSProperties}
              >
                <div className="flex flex-wrap items-start justify-between gap-2 text-xs text-[var(--mut)] mb-2.5">
                  <div className="flex flex-wrap items-center gap-1.5 font-semibold min-w-0">
                    <span className="font-bold" style={{ color: boardColor }}>
                      {trBoard(q.board, isUrdu)}
                    </span>
                    <span>·</span>
                    <span>{trGrade(q.grade, isUrdu)}</span>
                    <span>·</span>
                    <span>{trSubject(q.subject, isUrdu)}</span>
                    {q.chapter && (
                      <>
                        <span>·</span>
                        <span>{q.chapter}</span>
                      </>
                    )}
                    <span>·</span>
                    <span>{trDifficulty(q.difficulty, isUrdu)}</span>
                    <span>·</span>
                    <span>{trQuestionLang(qLang, isUrdu)}</span>
                    <span>·</span>
                    <span className="tabular-nums">
                      {q.marks} {isUrdu ? 'نمبر' : `mark${q.marks > 1 ? 's' : ''}`}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-x-2.5 gap-y-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleBookmark(q)}
                      aria-label={
                        isBookmarked
                          ? t('Remove bookmark', 'بُک مارک ہٹائیں')
                          : t('Bookmark question', 'سوال محفوظ کریں')
                      }
                      className={`inline-flex items-center gap-1 text-xs font-bold bg-transparent border-0 cursor-pointer whitespace-nowrap ${
                        isBookmarked ? 'text-[var(--co)]' : 'text-[var(--mut)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                      <span>{isBookmarked ? t('Saved', 'محفوظ') : t('Save', 'محفوظ کریں')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleReveal(q.id)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer whitespace-nowrap"
                    >
                      {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>
                        {revealed
                          ? t('Hide Answer', 'جواب چھپائیں')
                          : t('Show Answer & Explanation', 'جواب اور وضاحت دکھائیں')}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openReportModal(q, displayNumber)}
                      aria-label={t('Report Problem', 'مسئلہ رپورٹ کریں')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-rose-500 hover:text-rose-400 bg-transparent border-0 cursor-pointer whitespace-nowrap"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>{t('Report Problem', 'مسئلہ رپورٹ کریں')}</span>
                    </button>
                  </div>
                </div>

                <h3
                  dir={showUrduPrompt || isUrduText(displayPrompt) ? 'rtl' : 'ltr'}
                  className="text-base sm:text-lg font-extrabold mb-3"
                >
                  {displayNumber}. {displayPrompt}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const showOk = revealed && opt.isCorrect;
                    return (
                      <div
                        key={oIdx}
                        dir="auto"
                        className={`px-3.5 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 transition-colors ${
                          showOk
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500'
                            : 'border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)]'
                        }`}
                      >
                        <span className="font-bold opacity-70">{String.fromCharCode(65 + oIdx)}.</span>
                        <span className="flex-1">{opt.text}</span>
                        {showOk && <span className="text-xs font-extrabold">✓</span>}
                      </div>
                    );
                  })}
                </div>

                {revealed && (
                  <div className="mt-3 pt-3 border-t border-[var(--ln)] text-sm text-[var(--mut)]" dir="auto">
                    <strong className="text-[var(--ink)]">
                      {t('Answer & Explanation:', 'جواب اور وضاحت:')}{' '}
                    </strong>
                    {isUrdu && q.urduExplanation
                      ? q.urduExplanation
                      : q.explanation ||
                        t('Correct answer highlighted above.', 'درست جواب اوپر نمایاں کیا گیا ہے۔')}
                  </div>
                )}
              </div>
            );
          })}
            </div>

            {filtered.length > MCQS_PAGE_SIZE && (
              <div className="bb-panel a mt-6 p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-extrabold tabular-nums border border-[var(--te)]/45 bg-[var(--te)]/10 text-[#0c7269] dark:text-[#2dd4bf]">
                  {t(
                    `Questions ${pageStartIdx + 1}-${Math.min(pageStartIdx + MCQS_PAGE_SIZE, filtered.length)} of ${filtered.length} (Page ${safePage}/${totalPages})`,
                    `سوالات ${pageStartIdx + 1}-${Math.min(pageStartIdx + MCQS_PAGE_SIZE, filtered.length)} از ${filtered.length} (صفحہ ${safePage}/${totalPages})`
                  )}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bb-btn gh sm"
                  >
                    {t('Previous', 'پچھلا')}
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bb-btn gh sm"
                  >
                    {t('Next', 'اگلا')}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

      {/* Report a Problem Modal */}
      {reportingItem && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mcq-report-title"
          onClick={() => !reportSubmitting && setReportingItem(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl p-5 sm:p-6 space-y-5 text-start"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
              <h2
                id="mcq-report-title"
                className="text-xl font-extrabold m-0 text-[var(--te)]"
              >
                {t('Report a problem', 'مسئلہ رپورٹ کریں')}
              </h2>
              <button
                type="button"
                onClick={() => setReportingItem(null)}
                disabled={reportSubmitting}
                aria-label={t('Close', 'بند کریں')}
                className="w-8 h-8 rounded-full border-0 bg-transparent hover:bg-[var(--surface-alt)] flex items-center justify-center cursor-pointer text-[var(--mut)] hover:text-[var(--ink)] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Reporting Question Preview */}
            <div className="p-3.5 rounded-xl bg-[var(--surface-alt)] border border-[var(--ln)] border-s-4 border-s-[var(--co)] space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--mut)]">
                {t('REPORTING THIS QUESTION', 'اس سوال کی رپورٹ')}
              </div>
              <div className="text-sm font-bold text-[var(--ink)] leading-snug">
                {isUrdu && reportingItem.question.urduQuestionText
                  ? reportingItem.question.urduQuestionText
                  : reportingItem.question.questionText}
              </div>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-4">
              {/* Multi-select Reasons */}
              <div className="space-y-2.5">
                <div className="text-sm">
                  <strong className="font-extrabold text-[var(--ink)]">
                    {t("What's wrong?", 'کیا مسئلہ ہے؟')}
                  </strong>{' '}
                  <span className="text-[var(--mut)]">
                    {t('Select all that apply', 'جو لاگو ہوں منتخب کریں')}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {REPORT_REASON_OPTIONS.map((opt) => {
                    const active = reportReasons.includes(opt.key);
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => toggleReportReason(opt.key)}
                        aria-pressed={active}
                        className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--te)] bg-[var(--te)]/15 text-[var(--te)] font-bold'
                            : 'border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--te)]/60'
                        }`}
                      >
                        {t(opt.key, opt.ur)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Expandable Note */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowReportNote((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--te)] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                >
                  <span>{showReportNote ? '−' : '+'}</span>
                  <span>
                    {showReportNote
                      ? t('Hide note', 'نوٹ چھپائیں')
                      : t('Add a note (optional)', 'نوٹ شامل کریں (اختیاری)')}
                  </span>
                </button>
                {showReportNote && (
                  <textarea
                    id="report-details"
                    rows={3}
                    maxLength={1000}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder={t(
                      'Share the correct answer or explain what needs fixing...',
                      'درست جواب یا اصلاح کی تفصیل لکھیں...'
                    )}
                    className="bb-input text-sm resize-y"
                  />
                )}
              </div>

              {/* Account / Guest Info Box */}
              <div className="rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)]/50 p-4 space-y-3">
                <p className="text-sm text-[var(--mut)] m-0 leading-relaxed">
                  {user ? (
                    <>
                      {t('Signed in as', 'سائن ان بطور')}{' '}
                      <strong className="text-[var(--ink)]">
                        {profile?.displayName || user.displayName || user.email}
                      </strong>
                      :
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => loginWithGoogle()}
                        className="font-bold text-[var(--te)] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                      >
                        {t('Log in', 'لاگ ان کریں')}
                      </button>{' '}
                      {t('with your account, or continue as a guest:', 'اپنے اکاؤنٹ سے، یا بطور مہمان جاری رکھیں:')}
                    </>
                  )}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="report-name" className="block text-xs font-extrabold text-[var(--ink)] mb-1">
                      {t('Name', 'نام')}
                    </label>
                    <input
                      id="report-name"
                      type="text"
                      maxLength={120}
                      value={reportName}
                      onChange={(e) => setReportName(e.target.value)}
                      placeholder={t('Your name', 'آپ کا نام')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--te)]/60 focus:border-[var(--te)] bg-[var(--surface)] text-sm text-[var(--ink)] outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="report-email" className="block text-xs font-extrabold text-[var(--ink)] mb-1">
                      {t('Email', 'ای میل')}
                    </label>
                    <input
                      id="report-email"
                      type="email"
                      maxLength={254}
                      value={reportEmail}
                      onChange={(e) => setReportEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--te)]/60 focus:border-[var(--te)] bg-[var(--surface)] text-sm text-[var(--ink)] outline-none"
                    />
                  </div>
                </div>
              </div>

              {reportError && (
                <div className="flex items-center gap-2 text-xs font-bold text-rose-500">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{reportError}</span>
                </div>
              )}

              {reportSuccess && (
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-500">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{reportSuccess}</span>
                </div>
              )}

              {/* Footer */}
              <div className="space-y-2 pt-1">
                {reportReasons.length === 0 && (
                  <div className="text-xs font-semibold text-[var(--mut)] text-end">
                    {t('Pick at least one reason', 'کم از کم ایک وجہ منتخب کریں')}
                  </div>
                )}
                <div className="flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setReportingItem(null)}
                    disabled={reportSubmitting}
                    className="px-5 py-2.5 rounded-xl border-2 border-[var(--te)]/70 bg-transparent text-[var(--te)] font-bold text-sm cursor-pointer hover:bg-[var(--te)]/10 transition-colors"
                  >
                    {t('Cancel', 'منسوخ کریں')}
                  </button>
                  <button
                    type="submit"
                    disabled={reportReasons.length === 0 || reportSubmitting}
                    className="px-5 py-2.5 rounded-xl border-0 bg-[var(--te)] text-white font-bold text-sm cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed hover:opacity-95 transition-opacity"
                  >
                    {reportSubmitting
                      ? t('Sending...', 'ارسال ہو رہا ہے...')
                      : t('Send report', 'رپورٹ ارسال کریں')}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
