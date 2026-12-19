import React, { useMemo, useState } from 'react';
import { BookOpen, Download, ExternalLink, Eye, X } from 'lucide-react';
import {
  BOARDS,
  PAPER_CATEGORY_OPTIONS,
  SUBJECTS,
  getGradesForPaperCategory,
} from '../data/syllabusData';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trBoard, trGrade, trPaperCategory, trPaperType, trSubject } from '../lib/i18n';
import { exportClassPaperPdf } from '../lib/pdfExport';
import type { ClassPaper, PaperCategory } from '../types';

export const ClassPapersPage: React.FC = () => {
  const { papers } = useData();
  const { isUrdu, t } = useLanguage();
  const [paperCategory, setPaperCategory] = useState<PaperCategory | ''>('');
  const [board, setBoard] = useState('');
  const [grade, setGrade] = useState('');
  const [subject, setSubject] = useState('');
  const [paperType, setPaperType] = useState('');
  const [activePaper, setActivePaper] = useState<ClassPaper | null>(null);

  const availableGrades = useMemo(
    () => getGradesForPaperCategory(board, paperCategory),
    [board, paperCategory]
  );

  const filtered = useMemo(() => {
    return papers.filter((p) => {
      if (paperCategory && (p.paperCategory || 'Standard / Board Papers') !== paperCategory) {
        return false;
      }
      if (board && p.board !== board) return false;
      if (grade && p.grade !== grade) return false;
      if (subject && p.subject !== subject) return false;
      if (paperType && p.paperType !== paperType) return false;
      return true;
    });
  }, [papers, paperCategory, board, grade, subject, paperType]);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 text-start">
      <div className="mb-6">
        <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">
          {t('Class Papers & Syllabi', 'کلاس پیپرز اور نصاب')}
        </h1>
        <p className="a text-[var(--mut)] mt-1">
          {t(
            'View online or download PDF past papers, model papers, and syllabus guides for Sindh Board, Federal Board, Punjab Board, O & A Level, and Aga Khan University.',
            'سندھ، فیڈرل، پنجاب، او/اے لیول اور آغا خان بورڈ کے پرانے پرچے، ماڈل پیپرز اور نصاب گائیڈز آن لائن دیکھیں یا PDF ڈاؤن لوڈ کریں۔'
          )}
        </p>
      </div>

      {/* Filters */}
      <div className="bb-panel a mb-7 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={paperCategory}
            onChange={(e) => {
              const nextCat = e.target.value as PaperCategory | '';
              setPaperCategory(nextCat);
              const nextGrades = getGradesForPaperCategory(board, nextCat);
              if (grade && !nextGrades.includes(grade)) {
                setGrade('');
              }
            }}
            className="bb-input text-sm"
          >
            <option value="">{t('All Paper Series', 'تمام پیپر سیریز')}</option>
            {PAPER_CATEGORY_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {trPaperCategory(c.label, isUrdu)}
              </option>
            ))}
          </select>

          <select
            value={board}
            onChange={(e) => {
              const nextBoard = e.target.value;
              setBoard(nextBoard);
              const nextGrades = getGradesForPaperCategory(nextBoard, paperCategory);
              if (grade && !nextGrades.includes(grade)) {
                setGrade('');
              }
            }}
            className="bb-input text-sm"
          >
            <option value="">{t('All Boards & Exams', 'تمام بورڈز اور امتحانات')}</option>
            {BOARDS.map((b) => (
              <option key={b.name} value={b.name}>
                {trBoard(b.name, isUrdu)} ({b.shortName})
              </option>
            ))}
          </select>

          <select value={grade} onChange={(e) => setGrade(e.target.value)} className="bb-input text-sm">
            <option value="">{t('All Grades / Levels', 'تمام جماعتیں')}</option>
            {availableGrades.map((g) => (
              <option key={g} value={g}>
                {trGrade(g, isUrdu)}
              </option>
            ))}
          </select>

          <select value={subject} onChange={(e) => setSubject(e.target.value)} className="bb-input text-sm">
            <option value="">{t('All Subjects', 'تمام مضامین')}</option>
            {SUBJECTS.map((s) => (
              <option key={s.name} value={s.name}>
                {trSubject(s.name, isUrdu)}
              </option>
            ))}
          </select>

          <select value={paperType} onChange={(e) => setPaperType(e.target.value)} className="bb-input text-sm">
            <option value="">{t('All Paper Types', 'تمام اقسام کے پرچے')}</option>
            <option value="Past Paper">{trPaperType('Past Paper', isUrdu)}</option>
            <option value="Model Paper">{trPaperType('Model Paper', isUrdu)}</option>
            <option value="Guess Paper">{trPaperType('Guess Paper', isUrdu)}</option>
            <option value="Syllabus Guide">{trPaperType('Syllabus Guide', isUrdu)}</option>
          </select>
        </div>
      </div>

      {/* Papers Grid */}
      {filtered.length === 0 ? (
        <div className="bb-panel a text-center py-12">
          <p className="text-lg font-bold">
            {t('No class papers found for those filters.', 'منتخب فلٹرز کے مطابق کوئی پیپر نہیں ملا۔')}
          </p>
          <button
            type="button"
            onClick={() => {
              setPaperCategory('');
              setBoard('');
              setGrade('');
              setSubject('');
              setPaperType('');
            }}
            className="bb-btn sm mt-4"
          >
            {t('Show All Papers', 'تمام پرچے دکھائیں')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((paper) => {
            const color = BOARDS.find((b) => b.name === paper.board)?.color || '#3b82f6';
            return (
              <div
                key={paper.id}
                className="bb-card a flex flex-col justify-between"
                style={{ '--c': color } as React.CSSProperties}
              >
                <div>
                  <div className="text-xs font-bold mb-1.5" style={{ color }}>
                    {paper.paperCategory && paper.paperCategory !== 'Standard / Board Papers'
                      ? `${trPaperCategory(paper.paperCategory, isUrdu)} · `
                      : ''}
                    {trBoard(paper.board, isUrdu)} · {trGrade(paper.grade, isUrdu)}
                  </div>
                  <h3 className="text-lg font-extrabold leading-snug mb-2" dir="auto">
                    {paper.title}
                  </h3>
                  <div className="text-xs text-[var(--mut)] space-y-1 mb-4 tabular-nums">
                    <div>
                      {trSubject(paper.subject, isUrdu)} · {trPaperType(paper.paperType, isUrdu)} ·{' '}
                      {paper.year}
                    </div>
                    <div>
                      {t('Duration:', 'وقت:')} {paper.durationMinutes} {t('mins', 'منٹ')} ·{' '}
                      {t('Total Marks:', 'کل نمبر:')} {paper.totalMarks}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--ln)]">
                  <button
                    type="button"
                    onClick={() => setActivePaper(paper)}
                    className="bb-btn sm te flex-1"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{t('View Online', 'آن لائن دیکھیں')}</span>
                  </button>
                  {paper.fileUrl && (
                    <a
                      href={paper.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bb-btn sm flex-1 no-underline"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{t('Paper File', 'سوالنامہ فائل')}</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => exportClassPaperPdf(paper)}
                    className="bb-btn sm gh flex-1"
                  >
                    <Download className="w-4 h-4" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Online Paper Viewer Modal */}
      {activePaper && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bb-panel max-w-3xl w-full max-h-[88vh] overflow-y-auto relative text-start">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--ln)]">
              <div>
                <div className="text-xs font-bold text-[var(--co)]">
                  {activePaper.paperCategory && activePaper.paperCategory !== 'Standard / Board Papers'
                    ? `${trPaperCategory(activePaper.paperCategory, isUrdu)} · `
                    : ''}
                  {trBoard(activePaper.board, isUrdu)} · {trGrade(activePaper.grade, isUrdu)} ·{' '}
                  {trSubject(activePaper.subject, isUrdu)} ({activePaper.year})
                </div>
                <h2 className="text-2xl font-extrabold mt-1" dir="auto">
                  {activePaper.title}
                </h2>
                <div className="text-xs text-[var(--mut)] mt-1 tabular-nums">
                  {trPaperType(activePaper.paperType, isUrdu)} · {activePaper.durationMinutes}{' '}
                  {t('minutes', 'منٹ')} · {activePaper.totalMarks} {t('marks', 'نمبر')}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePaper(null)}
                aria-label={t('Close paper viewer', 'پرچہ بند کریں')}
                className="w-9 h-9 rounded-full border border-[var(--ln)] grid place-items-center bg-[var(--surface-alt)] text-[var(--ink)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-5 space-y-6">
              {activePaper.sections.map((sec, idx) => (
                <div key={idx} className="space-y-2.5">
                  <div className="flex items-center gap-2 text-[var(--te)] font-extrabold text-base">
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span dir="auto">{sec.heading}</span>
                  </div>
                  {sec.instructions && (
                    <p className="text-xs italic text-[var(--mut)] m-0" dir="auto">
                      {sec.instructions}
                    </p>
                  )}
                  <div className="space-y-2 ps-2">
                    {sec.items.map((item, iIdx) => (
                      <div
                        key={iIdx}
                        dir="auto"
                        className="p-3 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] text-sm leading-relaxed"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[var(--ln)] flex flex-wrap justify-end gap-3">
              <button type="button" onClick={() => setActivePaper(null)} className="bb-btn gh sm">
                {t('Close', 'بند کریں')}
              </button>
              {activePaper.fileUrl && (
                <a
                  href={activePaper.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bb-btn te sm no-underline"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>{activePaper.fileName || t('Open Uploaded Paper', 'اپ لوڈ شدہ سوالنامہ کھولیں')}</span>
                </a>
              )}
              <button type="button" onClick={() => exportClassPaperPdf(activePaper)} className="bb-btn sm">
                <Download className="w-4 h-4" />
                <span>{t('Download Paper PDF', 'پیپر PDF ڈاؤن لوڈ کریں')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
