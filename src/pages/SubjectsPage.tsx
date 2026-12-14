import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, FileText, Play, Search } from 'lucide-react';
import { CHAPTERS_BY_SUBJECT, SUBJECTS } from '../data/syllabusData';
import { getSubjectPath } from '../data/seoCatalog';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trSubject } from '../lib/i18n';
import { toHref } from '../lib/router';
import type { PageRoute } from '../types';
import type { ActiveQuizConfig } from './QuizPage';

interface SubjectsPageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenPath?: (path: string) => void;
  onStartQuiz: (config: ActiveQuizConfig) => void;
  onOpenMcqs: (queryText: string, boardName?: string, gradeName?: string, subjectName?: string) => void;
}

export const SubjectsPage: React.FC<SubjectsPageProps> = ({
  onNavigate,
  onOpenPath,
  onStartQuiz,
  onOpenMcqs,
}) => {
  const { questions, studyResources, papers } = useData();
  const { t, isUrdu } = useLanguage();
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('Physics');

  const subjectCards = useMemo(() => {
    const pubQ = questions.filter((q) => q.isPublished);
    const pubR = studyResources.filter((r) => r.isPublished);
    const pubP = papers.filter((p) => p.isPublished);

    const known = new Set(SUBJECTS.map((s) => s.name));
    const merged = [...SUBJECTS];
    pubQ.forEach((q) => {
      if (q.subject && !known.has(q.subject)) {
        known.add(q.subject);
        merged.push({ name: q.subject, icon: '📚', color: '#0fb5a8' });
      }
    });

    const term = search.trim().toLowerCase();
    return merged
      .filter(
        (s) =>
          !term ||
          s.name.toLowerCase().includes(term) ||
          trSubject(s.name, true).toLowerCase().includes(term)
      )
      .map((s) => ({
        ...s,
        mcqCount: pubQ.filter((q) => q.subject === s.name).length,
        resourceCount: pubR.filter((r) => r.subject === s.name).length,
        paperCount: pubP.filter((p) => p.subject === s.name).length,
        chapters: CHAPTERS_BY_SUBJECT[s.name] || [
          t('Core Syllabus & Revision', 'بنیادی نصاب اور دہرائی'),
        ],
      }));
  }, [questions, studyResources, papers, search, t]);

  const activeSubjectMeta = useMemo(
    () =>
      subjectCards.find((s) => s.name === selectedSubject) ||
      subjectCards[0] ||
      null,
    [subjectCards, selectedSubject]
  );

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 pt-8 pb-8 space-y-6 text-start">
      {/* Header */}
      <div className="bb-panel a flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-3xl">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--sk)]">
            {t('Subject & Chapter Organization', 'مضامین اور ابواب کی فہرست')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 mb-2">
            {t('Subjects & Syllabus Chapters', 'مضامین اور نصابی ابواب')}
          </h1>
          <p className="text-sm sm:text-base text-[var(--mut)] m-0">
            {t(
              'Select a subject to inspect chapter breakdowns, study notes, and launch instant topical MCQs or practice quizzes.',
              'کسی بھی مضمون کا انتخاب کر کے ابواب کی تفصیل، اسٹڈی نوٹس اور متعلقہ کوئز فوری شروع کریں۔'
            )}
          </p>
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-[var(--mut)] absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('Filter subjects...', 'مضمون تلاش کریں...')}
            className="bb-input ps-10 text-sm"
          />
        </div>
      </div>

      {/* Selected Subject Chapter Breakdown */}
      {activeSubjectMeta && (
        <div className="bb-panel a space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--ln)] pb-4">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{activeSubjectMeta.icon}</span>
              <div>
                <h2 className="text-2xl font-extrabold m-0">
                  {trSubject(activeSubjectMeta.name, isUrdu)}
                </h2>
                <div className="text-xs font-semibold text-[var(--mut)] mt-0.5 tabular-nums">
                  {activeSubjectMeta.chapters.length} {t('Chapters', 'ابواب')} ·{' '}
                  {activeSubjectMeta.mcqCount} {t('MCQs', 'سوالات')} ·{' '}
                  {activeSubjectMeta.resourceCount} {t('Study Notes', 'اسٹڈی نوٹس')} ·{' '}
                  {activeSubjectMeta.paperCount} {t('Past Papers', 'پرانے پرچے')}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={toHref(getSubjectPath(activeSubjectMeta.name))}
                onClick={(e) => {
                  if (onOpenPath) {
                    e.preventDefault();
                    onOpenPath(getSubjectPath(activeSubjectMeta.name));
                  }
                }}
                className="bb-btn gh sm no-underline"
              >
                <BookOpen className="w-4 h-4" />
                <span>{t('Open Subject Page', 'مضمون کا صفحہ')}</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('study-resources')}
                className="bb-btn gh sm"
              >
                <FileText className="w-4 h-4" />
                <span>{t('Study Notes', 'اسٹڈی نوٹس')}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onStartQuiz({
                    subject: activeSubjectMeta.name,
                    count: -1,
                    mode: 'practice',
                    title: `${trSubject(activeSubjectMeta.name, isUrdu)} ${t('Mastery Quiz', 'ماسٹری کوئز')}`,
                  })
                }
                className="bb-btn te sm"
              >
                <Play className="w-4 h-4" />
                <span>{t('Quiz Subject', 'مضمون کا کوئز')}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeSubjectMeta.chapters.map((chapter, idx) => (
              <div
                key={chapter}
                className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--co)] tabular-nums">
                    {t(`Chapter ${idx + 1}`, `باب ${idx + 1}`)}
                  </div>
                  <div className="text-sm font-bold leading-snug">{chapter}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenMcqs(activeSubjectMeta.name)}
                  className="text-xs font-bold text-[var(--te)] hover:underline shrink-0 cursor-pointer bg-transparent border-0"
                >
                  {t('Practice', 'مشق')} {isUrdu ? '←' : '→'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Subjects Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {subjectCards.map((sub) => {
          const isCurrent = activeSubjectMeta?.name === sub.name;
          return (
            <div
              key={sub.name}
              className={`bb-card a flex flex-col justify-between gap-4 ${
                isCurrent ? 'ring-2 ring-[var(--co)]' : ''
              }`}
              style={{ '--c': sub.color } as React.CSSProperties}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-3xl">{sub.icon}</span>
                  <span className="text-xs font-extrabold text-[var(--mut)] tabular-nums">
                    {sub.chapters.length} {t('Chapters', 'ابواب')}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold m-0">
                  <a
                    href={toHref(getSubjectPath(sub.name))}
                    onClick={(e) => {
                      if (onOpenPath) {
                        e.preventDefault();
                        onOpenPath(getSubjectPath(sub.name));
                      }
                    }}
                    className="text-[var(--ink)] hover:text-[var(--co)] no-underline"
                  >
                    {trSubject(sub.name, isUrdu)}
                  </a>
                </h3>
                <div className="text-xs text-[var(--mut)] font-semibold mt-1 tabular-nums">
                  {sub.mcqCount} {t('MCQs', 'سوالات')} · {sub.resourceCount} {t('Notes', 'نوٹس')} ·{' '}
                  {sub.paperCount} {t('Papers', 'پرچے')}
                </div>
                <ul className="mt-3 mb-0 ps-4 text-xs text-[var(--mut)] space-y-1">
                  {sub.chapters.slice(0, 3).map((ch) => (
                    <li key={ch}>{ch}</li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-2 pt-2 border-t border-[var(--ln)]">
                <button
                  type="button"
                  onClick={() => setSelectedSubject(sub.name)}
                  className="bb-btn gh sm flex-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t('Chapters', 'ابواب')}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onStartQuiz({
                      subject: sub.name,
                      count: 10,
                      mode: 'practice',
                      title: `${trSubject(sub.name, isUrdu)} ${t('Quick Quiz', 'فوری کوئز')}`,
                    })
                  }
                  className="bb-btn sm flex-1"
                >
                  <span>{t('Quiz', 'کوئز')}</span>
                  <ArrowRight className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
