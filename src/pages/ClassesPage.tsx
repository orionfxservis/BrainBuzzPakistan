import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, FileText, GraduationCap, Play } from 'lucide-react';
import { BOARDS, CLASS_METADATA } from '../data/syllabusData';
import { getClassPath } from '../data/seoCatalog';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { toHref } from '../lib/router';
import type { PageRoute } from '../types';
import type { ActiveQuizConfig } from './QuizPage';

interface ClassesPageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenPath?: (path: string) => void;
  onStartQuiz: (config: ActiveQuizConfig) => void;
  onOpenMcqs: (queryText: string, boardName?: string, gradeName?: string) => void;
}

export const ClassesPage: React.FC<ClassesPageProps> = ({
  onNavigate,
  onOpenPath,
  onStartQuiz,
  onOpenMcqs,
}) => {
  const { questions, papers, studyResources } = useData();
  const { t, isUrdu } = useLanguage();
  const [selectedBoard, setSelectedBoard] = useState<string>('');
  const [activeGrade, setActiveGrade] = useState<string>('Grade 10');

  const classStats = useMemo(() => {
    const publishedQuestions = questions.filter((q) => q.isPublished);
    const publishedPapers = papers.filter((p) => p.isPublished);
    const publishedResources = studyResources.filter((r) => r.isPublished);

    return CLASS_METADATA.filter(
      (c) => !selectedBoard || c.boards.includes(selectedBoard as (typeof c.boards)[number])
    ).map((meta) => {
      const mcqCount = publishedQuestions.filter(
        (q) => q.grade === meta.grade && (!selectedBoard || q.board === selectedBoard)
      ).length;
      const paperCount = publishedPapers.filter(
        (p) => p.grade === meta.grade && (!selectedBoard || p.board === selectedBoard)
      ).length;
      const resourceCount = publishedResources.filter(
        (r) => r.grade === meta.grade && (!selectedBoard || r.board === selectedBoard)
      ).length;
      return {
        ...meta,
        mcqCount,
        paperCount,
        resourceCount,
      };
    });
  }, [questions, papers, studyResources, selectedBoard]);

  const focusedClass = useMemo(
    () => classStats.find((c) => c.grade === activeGrade) || classStats[0],
    [classStats, activeGrade]
  );

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 pt-8 pb-8 space-y-6">
      {/* Header */}
      <div className="bb-panel a flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="max-w-3xl">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
            {t('Academic Pathways by Class', 'جماعت کے لحاظ سے تعلیمی تیاری')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 mb-2">
            {t('Classes & Grade Preparation', 'جماعتیں اور امتحانی تیاری')}
          </h1>
          <p className="text-sm sm:text-base text-[var(--mut)] m-0">
            {t(
              'Select your class from Grade 9 Matric through FSc Part II, O/A Levels, or Competitive Exams to access aligned MCQs, Study Notes, Past Papers, and Timed Tests.',
              'جماعت نہم، دہم، انٹرمیڈیٹ، او/اے لیولز یا مسابقتی امتحانات منتخب کر کے MCQs، نوٹس، پرانے پرچے اور آن لائن ٹیسٹ حاصل کریں۔'
            )}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
          <select
            aria-label="Filter classes by educational board"
            value={selectedBoard}
            onChange={(e) => setSelectedBoard(e.target.value)}
            className="bb-input text-sm sm:w-56"
          >
            <option value="">{t('All Pakistani & CAIE Boards', 'تمام تعلیمی بورڈز')}</option>
            {BOARDS.map((b) => (
              <option key={b.name} value={b.name}>
                {b.name} ({b.shortName})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onNavigate('boards')}
            className="bb-btn gh sm"
          >
            <GraduationCap className="w-4 h-4" />
            <span>{t('View Boards', 'بورڈز دیکھیں')}</span>
          </button>
        </div>
      </div>

      {/* Focused Class Quick Launch Bar */}
      {focusedClass && (
        <div className="bb-panel a flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-[var(--surface-soft)]">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">{focusedClass.icon}</span>
              <div>
                <h2 className="text-xl font-extrabold m-0">
                  {isUrdu ? focusedClass.urduTitle : focusedClass.title}
                </h2>
                <div className="text-xs text-[var(--mut)] font-semibold">
                  {focusedClass.audience} ·{' '}
                  <span className="tabular-nums font-bold text-[var(--ink)]">
                    {focusedClass.mcqCount} MCQs
                  </span>{' '}
                  ·{' '}
                  <span className="tabular-nums font-bold text-[var(--ink)]">
                    {focusedClass.paperCount} Papers
                  </span>{' '}
                  ·{' '}
                  <span className="tabular-nums font-bold text-[var(--ink)]">
                    {focusedClass.resourceCount} Study Guides
                  </span>
                </div>
              </div>
            </div>
            <p className="text-sm text-[var(--mut)] m-0 max-w-2xl">
              {focusedClass.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenMcqs('', selectedBoard, focusedClass.grade)}
              className="bb-btn gh sm"
            >
              <BookOpen className="w-4 h-4" />
              <span>{t('Browse MCQs', 'MCQs پڑھیں')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('study-resources')}
              className="bb-btn gh sm"
            >
              <FileText className="w-4 h-4" />
              <span>{t('Notes & Guides', 'نوٹس اور گائیڈز')}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onStartQuiz({
                  board: selectedBoard || undefined,
                  grade: focusedClass.grade,
                  count: 15,
                  mode: 'practice',
                  title: `${focusedClass.grade} Comprehensive Practice`,
                })
              }
              className="bb-btn te sm"
            >
              <Play className="w-4 h-4" />
              <span>{t('Start Class Quiz', 'کلاس کوئز شروع کریں')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Class Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {classStats.map((cls) => {
          const isSelected = focusedClass?.grade === cls.grade;
          return (
            <div
              key={cls.grade}
              className={`bb-card a flex flex-col justify-between gap-4 ${
                isSelected ? 'ring-2 ring-[var(--co)]' : ''
              }`}
              style={{ '--c': cls.color } as React.CSSProperties}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-3xl">{cls.icon}</span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--mut)] tabular-nums">
                    {cls.mcqCount} MCQs
                  </span>
                </div>

                <h3 className="text-lg font-extrabold m-0">
                  <a
                    href={toHref(getClassPath(cls.grade))}
                    onClick={(e) => {
                      if (onOpenPath) {
                        e.preventDefault();
                        onOpenPath(getClassPath(cls.grade));
                      }
                    }}
                    className="text-[var(--ink)] hover:text-[var(--co)] no-underline"
                  >
                    {isUrdu ? cls.urduTitle : cls.title}
                  </a>
                </h3>
                <div className="text-xs font-semibold text-[var(--co)] mt-1">{cls.audience}</div>
                <p className="text-xs sm:text-sm text-[var(--mut)] mt-2 mb-3 leading-relaxed">
                  {cls.description}
                </p>

                <div className="text-xs text-[var(--mut)] font-semibold mb-3">
                  <strong className="text-[var(--ink)]">{t('Core Subjects:', 'اہم مضامین:')}</strong>{' '}
                  {cls.focusSubjects.slice(0, 5).join(' · ')}
                  {cls.focusSubjects.length > 5 ? ` +${cls.focusSubjects.length - 5}` : ''}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--ln)]">
                <div className="flex items-center justify-between text-xs text-[var(--mut)] font-bold tabular-nums">
                  <span>{cls.paperCount} Past Papers</span>
                  <span>{cls.resourceCount} Notes &amp; Guides</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={toHref(getClassPath(cls.grade))}
                    onClick={(e) => {
                      if (onOpenPath) {
                        e.preventDefault();
                        onOpenPath(getClassPath(cls.grade));
                      }
                    }}
                    className="bb-btn gh sm flex-1 no-underline"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t('Open Hub', 'مکمل صفحہ')}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveGrade(cls.grade);
                      onStartQuiz({
                        board: selectedBoard || undefined,
                        grade: cls.grade,
                        count: 15,
                        mode: 'mock',
                        title: `${cls.grade} Timed Assessment`,
                      });
                    }}
                    className="bb-btn sm flex-1"
                  >
                    <span>{t('Mock Test', 'ٹیسٹ')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
