import React, { useMemo, useState } from 'react';
import { BookOpen, Download, Eye, X } from 'lucide-react';
import { BOARDS, SUBJECTS, getGradesForBoard } from '../data/syllabusData';
import { useData } from '../context/DataContext';
import { exportClassPaperPdf } from '../lib/pdfExport';
import type { ClassPaper } from '../types';

export const ClassPapersPage: React.FC = () => {
  const { papers } = useData();
  const [board, setBoard] = useState('');
  const [grade, setGrade] = useState('');
  const [subject, setSubject] = useState('');
  const [paperType, setPaperType] = useState('');
  const [activePaper, setActivePaper] = useState<ClassPaper | null>(null);

  const availableGrades = useMemo(() => getGradesForBoard(board), [board]);

  const filtered = useMemo(() => {
    return papers.filter((p) => {
      if (board && p.board !== board) return false;
      if (grade && p.grade !== grade) return false;
      if (subject && p.subject !== subject) return false;
      if (paperType && p.paperType !== paperType) return false;
      return true;
    });
  }, [papers, board, grade, subject, paperType]);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9">
      <div className="mb-6">
        <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">Class Papers &amp; Syllabi</h1>
        <p className="a text-[var(--mut)] mt-1">
          View online or download PDF past papers, model papers, and syllabus guides for Sindh Board, Federal Board,
          Punjab Board, O &amp; A Level, and Aga Khan University.
        </p>
      </div>

      {/* Filters */}
      <div className="bb-panel a mb-7 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={board}
            onChange={(e) => {
              const nextBoard = e.target.value;
              setBoard(nextBoard);
              const nextGrades = getGradesForBoard(nextBoard);
              if (grade && !nextGrades.includes(grade)) {
                setGrade('');
              }
            }}
            className="bb-input text-sm"
          >
            <option value="">All Boards &amp; Exams</option>
            {BOARDS.map((b) => (
              <option key={b.name} value={b.name}>
                {b.name} ({b.shortName})
              </option>
            ))}
          </select>

          <select value={grade} onChange={(e) => setGrade(e.target.value)} className="bb-input text-sm">
            <option value="">All Grades / Levels</option>
            {availableGrades.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select value={subject} onChange={(e) => setSubject(e.target.value)} className="bb-input text-sm">
            <option value="">All Subjects</option>
            {SUBJECTS.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          <select value={paperType} onChange={(e) => setPaperType(e.target.value)} className="bb-input text-sm">
            <option value="">All Paper Types</option>
            <option value="Past Paper">Past Paper</option>
            <option value="Model Paper">Model Paper</option>
            <option value="Guess Paper">Guess Paper</option>
            <option value="Syllabus Guide">Syllabus Guide</option>
          </select>
        </div>
      </div>

      {/* Papers Grid */}
      {filtered.length === 0 ? (
        <div className="bb-panel a text-center py-12">
          <p className="text-lg font-bold">No class papers found for those filters.</p>
          <button
            type="button"
            onClick={() => {
              setBoard('');
              setGrade('');
              setSubject('');
              setPaperType('');
            }}
            className="bb-btn sm mt-4"
          >
            Show All Papers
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
                    {paper.board} · {paper.grade}
                  </div>
                  <h3 className="text-lg font-extrabold leading-snug mb-2">{paper.title}</h3>
                  <div className="text-xs text-[var(--mut)] space-y-1 mb-4 tabular-nums">
                    <div>
                      {paper.subject} · {paper.paperType} · {paper.year}
                    </div>
                    <div>
                      Duration: {paper.durationMinutes} mins · Total Marks: {paper.totalMarks}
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
                    <span>View Online</span>
                  </button>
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
          <div className="bb-panel max-w-3xl w-full max-h-[88vh] overflow-y-auto relative">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--ln)]">
              <div>
                <div className="text-xs font-bold text-[var(--co)]">
                  {activePaper.board} · {activePaper.grade} · {activePaper.subject} ({activePaper.year})
                </div>
                <h2 className="text-2xl font-extrabold mt-1">{activePaper.title}</h2>
                <div className="text-xs text-[var(--mut)] mt-1 tabular-nums">
                  {activePaper.paperType} · {activePaper.durationMinutes} minutes · {activePaper.totalMarks} marks
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePaper(null)}
                aria-label="Close paper viewer"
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
                    <span>{sec.heading}</span>
                  </div>
                  {sec.instructions && (
                    <p className="text-xs italic text-[var(--mut)] m-0">{sec.instructions}</p>
                  )}
                  <div className="space-y-2 pl-2">
                    {sec.items.map((item, iIdx) => (
                      <div
                        key={iIdx}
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
                Close
              </button>
              <button type="button" onClick={() => exportClassPaperPdf(activePaper)} className="bb-btn sm">
                <Download className="w-4 h-4" />
                <span>Download Paper PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
