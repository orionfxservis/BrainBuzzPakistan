import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, Eye, EyeOff, Play, RotateCcw, Search, X } from 'lucide-react';
import { ALL_GRADES, BOARDS, SUBJECTS } from '../data/syllabusData';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { isUrduText, useLanguage } from '../context/LanguageContext';
import type { Question, QuestionLanguage } from '../types';

interface McqsPageProps {
  initialSearch?: string;
  initialBoard?: string;
  initialGrade?: string;
  initialSubject?: string;
  onStartQuiz: (config: { board?: string; subject?: string; grade?: string; count: number; title: string }) => void;
}

type SortOption = 'newest' | 'oldest' | 'easy-hard' | 'hard-easy' | 'subject' | 'marks';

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
  const { user } = useAuth();
  const { questions, bookmarks, toggleBookmark } = useData();
  const { t, isUrdu } = useLanguage();

  const [search, setSearch] = useState(initialSearch);
  const [boardScope, setBoardScope] = useState(initialBoard);
  const [gradeScope, setGradeScope] = useState(initialGrade);
  const [subject, setSubject] = useState(initialSubject);
  const [difficulty, setDifficulty] = useState('');
  const [language, setLanguage] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [revealAll, setRevealAll] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState('');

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

  const subjectOptions = useMemo(() => {
    const names = new Set<string>(SUBJECTS.map((s) => s.name));
    questions.forEach((q) => {
      if (q.subject) names.add(q.subject);
    });
    return Array.from(names);
  }, [questions]);

  const filtered = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    const list = questions.filter((item) => {
      if (boardScope && item.board !== boardScope) return false;
      if (gradeScope && item.grade !== gradeScope) return false;
      if (subject && item.subject !== subject) return false;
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
  }, [questions, search, boardScope, gradeScope, subject, difficulty, language, sortBy]);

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
      setBookmarkNote('Please sign in with Google to save MCQs to your Student Bookmarks.');
      return;
    }
    setBookmarkNote('');
    try {
      const added = await toggleBookmark(q);
      setBookmarkNote(added ? 'Saved to your Dashboard Bookmarks.' : 'Removed from Bookmarks.');
    } catch (err) {
      setBookmarkNote(err instanceof Error ? err.message : 'Unable to update bookmark.');
    }
  };

  const hasActiveFilters = Boolean(
    search || boardScope || gradeScope || subject || difficulty || language || sortBy !== 'newest'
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
                title: `${boardScope || 'All Sections'} · ${subject || 'Mixed Subjects'} Quiz`,
              })
            }
            className="bb-btn sm"
            disabled={filtered.length === 0}
          >
            <Play className="w-4 h-4" />
            <span>Quiz Filtered ({filtered.length})</span>
          </button>
        </div>
      </div>

      {/* Search and Filters Panel */}
      <div className="bb-panel a mb-7 p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
          <div className="sm:col-span-2">
            <label htmlFor="mcq-search" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
              Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--mut)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="mcq-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions, chapters, options, or topics..."
                className="bb-input ps-10 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="mcq-subject" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
              Subject
            </label>
            <select
              id="mcq-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="bb-input text-sm"
            >
              <option value="">All Subjects</option>
              {subjectOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="mcq-difficulty" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
              Difficulty level
            </label>
            <select
              id="mcq-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="bb-input text-sm"
            >
              <option value="">Any Difficulty</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div>
            <label htmlFor="mcq-language" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
              Language
            </label>
            <select
              id="mcq-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bb-input text-sm"
            >
              <option value="">Any Language</option>
              <option value="English">English</option>
              <option value="Urdu">Urdu</option>
              <option value="Bilingual">Bilingual</option>
            </select>
          </div>

          <div>
            <label htmlFor="mcq-sort" className="block text-xs font-bold text-[var(--mut)] mb-1.5">
              Sort
            </label>
            <select
              id="mcq-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bb-input text-sm"
            >
              <option value="newest">Latest / Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="easy-hard">Difficulty (Easy → Hard)</option>
              <option value="hard-easy">Difficulty (Hard → Easy)</option>
              <option value="subject">Subject (A–Z)</option>
              <option value="marks">Highest Marks</option>
            </select>
          </div>
        </div>

        {/* Optional Board & Class Quick Narrowing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[var(--ln)]">
          <select
            aria-label="Filter by board section"
            value={boardScope}
            onChange={(e) => setBoardScope(e.target.value)}
            className="bb-input text-xs py-2"
          >
            <option value="">All Boards &amp; Sections</option>
            {BOARDS.map((b) => (
              <option key={b.name} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by class or grade"
            value={gradeScope}
            onChange={(e) => setGradeScope(e.target.value)}
            className="bb-input text-xs py-2"
          >
            <option value="">All Classes / Grades</option>
            {ALL_GRADES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-2 border-t border-[var(--ln)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--mut)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tabular-nums font-semibold">
              Showing <strong className="text-[var(--ink)]">{filtered.length}</strong> of {questions.length} MCQs across all sections
            </span>
            {boardScope && (
              <button
                type="button"
                onClick={() => setBoardScope('')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--surface-soft)] text-[var(--co)] font-bold border border-[var(--ln)] cursor-pointer"
              >
                <span>Board: {boardScope}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {gradeScope && (
              <button
                type="button"
                onClick={() => setGradeScope('')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--surface-soft)] text-[var(--te)] font-bold border border-[var(--ln)] cursor-pointer"
              >
                <span>Class: {gradeScope}</span>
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
                setDifficulty('');
                setLanguage('');
                setSortBy('newest');
              }}
              className="inline-flex items-center gap-1 font-bold text-[var(--co)] bg-transparent border-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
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
          <p className="text-lg font-bold">No MCQs match those filters yet.</p>
          <p className="text-sm text-[var(--mut)] mt-1">
            Try clearing a filter or switching Language / Difficulty level back to Any.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((q, idx) => {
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
                className="bb-card a"
                style={{ '--c': boardColor, padding: '20px 24px' } as React.CSSProperties}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--mut)] mb-2.5">
                  <div className="flex flex-wrap items-center gap-1.5 font-semibold">
                    <span className="font-bold" style={{ color: boardColor }}>
                      {q.board}
                    </span>
                    <span>·</span>
                    <span>{q.grade}</span>
                    <span>·</span>
                    <span>{q.subject}</span>
                    {q.chapter && (
                      <>
                        <span>·</span>
                        <span>{q.chapter}</span>
                      </>
                    )}
                    <span>·</span>
                    <span>{q.difficulty}</span>
                    <span>·</span>
                    <span>{qLang}</span>
                    <span>·</span>
                    <span className="tabular-nums">
                      {q.marks} mark{q.marks > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleBookmark(q)}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                      className={`inline-flex items-center gap-1 text-xs font-bold bg-transparent border-0 cursor-pointer ${
                        isBookmarked ? 'text-[var(--co)]' : 'text-[var(--mut)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                      <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleReveal(q.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer"
                    >
                      {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{revealed ? 'Hide Answer' : 'Show Answer & Explanation'}</span>
                    </button>
                  </div>
                </div>

                <h3
                  dir={showUrduPrompt || isUrduText(displayPrompt) ? 'rtl' : 'ltr'}
                  className="text-base sm:text-lg font-extrabold mb-3"
                >
                  {idx + 1}. {displayPrompt}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const showOk = revealed && opt.isCorrect;
                    return (
                      <div
                        key={oIdx}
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
                  <div className="mt-3 pt-3 border-t border-[var(--ln)] text-sm text-[var(--mut)]">
                    <strong className="text-[var(--ink)]">Answer &amp; Explanation: </strong>
                    {isUrdu && q.urduExplanation
                      ? q.urduExplanation
                      : q.explanation || 'Correct answer highlighted above.'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
