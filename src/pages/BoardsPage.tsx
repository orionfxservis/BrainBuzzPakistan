import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, FileText, Layers, Play } from 'lucide-react';
import { BOARDS } from '../data/syllabusData';
import { getBoardPath } from '../data/seoCatalog';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trBoard, trBoardSub, trGrade, trSubject } from '../lib/i18n';
import { toHref } from '../lib/router';
import type { BoardName, PageRoute } from '../types';
import type { ActiveQuizConfig } from './QuizPage';

interface BoardsPageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenPath?: (path: string) => void;
  onStartQuiz: (config: ActiveQuizConfig) => void;
  onOpenMcqs: (queryText: string, boardName?: string, gradeName?: string) => void;
}

const BOARD_NOTES: Record<BoardName, string> = {
  'Sindh Board':
    'Covers BSEK Karachi, BIEK, Hyderabad, Sukkur, Larkana & Mirpurkhas syllabi for Grades 9–12 and General aptitude.',
  'Federal Board':
    'SLO-based conceptual multiple choice, short structured prompts, and FBISE model paper alignment for Islamabad & Overseas centers.',
  'Punjab Board':
    'Lahore, Rawalpindi, Multan, Faisalabad & Gujranwala BISE textbook alignment in English and Urdu medium.',
  'O & A Level':
    'Cambridge International GCE O-Level (5054, 5070, 5090, 4024, 2210), AS-Level & A2-Level Paper 1 topical mastery.',
  'Aga Khan University':
    'AKU-EB higher-order cognitive MCQs and medical/health-sciences conceptual readiness for Grades 9–12.',
  'Competitive Exams':
    'CSS MPT, PMS, FPSC, PPSC, NTS, and FIA/NCCIA Cyber Wing technical & one-paper recruitment prep.',
};

const BOARD_NOTES_UR: Record<BoardName, string> = {
  'Sindh Board':
    'کراچی (BSEK / BIEK)، حیدرآباد، سکھر، لاڑکانہ اور میرپورخاص بورڈز کے جماعت 9 تا 12 اور جنرل امتحانات کا نصاب۔',
  'Federal Board':
    'اسلام آباد اور اوورسیز مراکز کے لیے SLO پر مبنی تصوراتی MCQs، مختصر سوالات اور FBISE ماڈل پیپر پیٹرن۔',
  'Punjab Board':
    'لاہور، راولپنڈی، ملتان، فیصل آباد اور گوجرانوالہ بورڈز کی درسی کتب کے مطابق انگریزی و اردو میڈیم تیاری۔',
  'O & A Level':
    'کیمبرج انٹرنیشنل GCE او لیول (5054, 5070, 5090, 4024, 2210)، AS لیول اور A2 پیپر 1 کی مکمل مشق۔',
  'Aga Khan University':
    'جماعت 9 تا 12 کے لیے آغا خان یونیورسٹی ایگزامینیشن بورڈ کے اعلیٰ علمی MCQs اور میڈیکل انٹری ٹیسٹ تیاری۔',
  'Competitive Exams':
    'CSS MPT، PMS، FPSC، PPSC، NTS اور FIA/NCCIA سائبر ونگ ٹیکنیکل و ون پیپر بھرتی ٹیسٹ کی تیاری۔',
};

export const BoardsPage: React.FC<BoardsPageProps> = ({
  onNavigate,
  onOpenPath,
  onStartQuiz,
  onOpenMcqs,
}) => {
  const { questions, papers, studyResources } = useData();
  const { t, isUrdu } = useLanguage();
  const [selectedGradeByBoard, setSelectedGradeByBoard] = useState<Record<string, string>>({});

  const boardMetrics = useMemo(() => {
    const pubQ = questions.filter((q) => q.isPublished);
    const pubP = papers.filter((p) => p.isPublished);
    const pubR = studyResources.filter((r) => r.isPublished);

    return BOARDS.map((b) => {
      const bQuestions = pubQ.filter((q) => q.board === b.name);
      const bPapers = pubP.filter((p) => p.board === b.name);
      const bResources = pubR.filter((r) => r.board === b.name);
      const subjectsCovered = Array.from(new Set(bQuestions.map((q) => q.subject)));

      return {
        ...b,
        mcqCount: bQuestions.length,
        paperCount: bPapers.length,
        resourceCount: bResources.length,
        subjectsCovered,
      };
    });
  }, [questions, papers, studyResources]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 pt-8 pb-8 space-y-6 text-start">
      <div className="bb-panel a flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-3xl">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
            {t('Curriculum & Examination Boards', 'پاکستانی و کیمبرج تعلیمی بورڈز')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 mb-2">
            {t('Board-Specific Syllabi & Prep Hubs', 'بورڈ کے مطابق نصاب اور امتحانی تیاری')}
          </h1>
          <p className="text-sm sm:text-base text-[var(--mut)] m-0">
            {t(
              'Explore examination blueprints, allowed standards, topical MCQs, and past papers organized specifically for Pakistani regional boards, Cambridge International, and Federal recruitment exams.',
              'سندھ، فیڈرل، پنجاب، آغا خان یونیورسٹی، کیمبرج او/اے لیولز اور مسابقتی امتحانات کا مکمل نصاب اور تیاری۔'
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button type="button" onClick={() => onNavigate('classes')} className="bb-btn gh sm">
            <Layers className="w-4 h-4" />
            <span>{t('By Class', 'جماعت کے مطابق')}</span>
          </button>
          <button type="button" onClick={() => onNavigate('papers')} className="bb-btn sm">
            <FileText className="w-4 h-4" />
            <span>{t('Past Papers', 'پرانے پرچے')}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {boardMetrics.map((board) => {
          const activeGrade = selectedGradeByBoard[board.name] || board.grades[0] || '';
          return (
            <div
              key={board.name}
              className="bb-card a flex flex-col justify-between gap-4"
              style={{ '--c': board.color } as React.CSSProperties}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{board.icon}</span>
                    <div>
                      <h2 className="text-xl font-extrabold m-0">
                        <a
                          href={toHref(getBoardPath(board.name))}
                          onClick={(e) => {
                            if (onOpenPath) {
                              e.preventDefault();
                              onOpenPath(getBoardPath(board.name));
                            }
                          }}
                          className="text-[var(--ink)] hover:text-[var(--co)] no-underline"
                        >
                          {trBoard(board.name, isUrdu)}
                        </a>
                      </h2>
                      <div className="text-xs font-bold text-[var(--co)]">
                        {board.shortName} · {trBoardSub(board.name, board.subtitle, isUrdu)}
                      </div>
                    </div>
                  </div>
                  <div className="text-end shrink-0 text-xs font-bold text-[var(--mut)] tabular-nums">
                    <div>
                      {board.mcqCount} {t('MCQs', 'سوالات')}
                    </div>
                    <div>
                      {board.paperCount} {t('Papers', 'پرچے')}
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[var(--mut)] mt-3 mb-3 leading-relaxed">
                  {isUrdu ? BOARD_NOTES_UR[board.name] : BOARD_NOTES[board.name]}
                </p>

                <div className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--ink)]">
                      {t('Choose Grade / Standard:', 'جماعت منتخب کریں:')}
                    </span>
                    <span className="text-xs font-semibold text-[var(--mut)] tabular-nums">
                      {board.resourceCount} {t('Study Guides', 'اسٹڈی گائیڈز')}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {board.grades.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() =>
                          setSelectedGradeByBoard((prev) => ({ ...prev, [board.name]: g }))
                        }
                        className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                          activeGrade === g
                            ? 'bg-[var(--co)] text-white border-[var(--co)]'
                            : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--ln)] hover:border-[var(--co)]'
                        }`}
                      >
                        {trGrade(g, isUrdu)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 text-xs text-[var(--mut)] font-semibold">
                  <strong className="text-[var(--ink)]">{t('Active Subjects:', 'مضامین:')}</strong>{' '}
                  {board.subjectsCovered.length > 0
                    ? board.subjectsCovered.map((s) => trSubject(s, isUrdu)).join(' · ')
                    : t('General Academic Syllabus', 'عمومی تعلیمی نصاب')}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--ln)]">
                <a
                  href={toHref(getBoardPath(board.name))}
                  onClick={(e) => {
                    if (onOpenPath) {
                      e.preventDefault();
                      onOpenPath(getBoardPath(board.name));
                    }
                  }}
                  className="bb-btn gh sm no-underline"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>{t('Board Hub', 'بورڈ صفحہ')}</span>
                </a>
                <button
                  type="button"
                  onClick={() => onOpenMcqs('', board.name, activeGrade)}
                  className="bb-btn gh sm"
                >
                  <FileText className="w-4 h-4" />
                  <span>{t('MCQs Bank', 'MCQs بینک')}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onStartQuiz({
                      board: board.name,
                      grade: activeGrade || undefined,
                      count: 15,
                      mode: 'practice',
                      title: `${trBoard(board.name, isUrdu)}${
                        activeGrade ? ` (${trGrade(activeGrade, isUrdu)})` : ''
                      } ${t('Practice', 'پریکٹس')}`,
                    })
                  }
                  className="bb-btn te sm"
                >
                  <Play className="w-4 h-4" />
                  <span>{t('Practice Test', 'پریکٹس ٹیسٹ')}</span>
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
