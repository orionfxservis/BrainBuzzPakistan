import React from 'react';
import { BookOpen, Download, Play } from 'lucide-react';
import { useData } from '../context/DataContext';
import { exportClassPaperPdf } from '../lib/pdfExport';
import type { ActiveQuizConfig } from './QuizPage';
import type { PageRoute } from '../types';

interface CssPrepPageProps {
  onStartQuiz: (config: ActiveQuizConfig) => void;
  onNavigate: (route: PageRoute) => void;
}

const CSS_MODULES = [
  {
    title: 'CSS MPT (Preliminary Screening)',
    desc: '200-mark MCQ screening test covering English, Urdu, Islamic Studies, General Abilities, and Current Affairs.',
    subject: undefined,
    color: '#ff6a3d',
    icon: '🎯',
    marks: '200 MCQs · 33% Passing',
  },
  {
    title: 'General Science & Ability (GSA)',
    desc: 'Physical sciences, biological sciences, environmental science, and quantitative analytical reasoning.',
    subject: 'General Knowledge',
    color: '#0fb5a8',
    icon: '🔬',
    marks: '100 Marks · Compulsory',
  },
  {
    title: 'Pakistan Affairs',
    desc: 'Pre-partition history, 1973 Constitution, foreign policy, economy, and national challenges.',
    subject: 'Pakistan Studies',
    color: '#16a34a',
    icon: '🇵🇰',
    marks: '100 Marks · Compulsory',
  },
  {
    title: 'English Precis & Composition',
    desc: 'Vocabulary, grammar correction, idioms, comprehension, pair of words, and precis structure.',
    subject: 'English',
    color: '#3b82f6',
    icon: '✍️',
    marks: '100 Marks · Compulsory',
  },
  {
    title: 'Islamic Studies',
    desc: 'Quranic teachings, Seerah, Islamic jurisprudence, governance, and comparative ethics.',
    subject: 'Islamic Studies',
    color: '#d97706',
    icon: '🕌',
    marks: '100 Marks · Compulsory',
  },
  {
    title: 'Optional: Economics & CS',
    desc: 'Macro/microeconomics, international trade, algorithms, networking, and database systems.',
    subject: 'Computer Science',
    color: '#ec4899',
    icon: '📊',
    marks: '100–200 Marks · Optional',
  },
];

export const CssPrepPage: React.FC<CssPrepPageProps> = ({ onStartQuiz, onNavigate }) => {
  const { papers, questions } = useData();
  const cssPapers = papers.filter((p) => p.title.toLowerCase().includes('css') || p.board === 'Competitive Exams');
  const cssCount = questions.filter((q) => q.board === 'Competitive Exams').length;

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-8">
      <div
        className="a rounded-[30px] p-7 sm:p-9 text-white flex flex-wrap items-center justify-between gap-6"
        style={{
          background: 'linear-gradient(125deg, #ff6a3d, #ff9a3d 55%, #ec4899)',
        }}
      >
        <div className="max-w-xl space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider opacity-90">
            FPSC Central Superior Services
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold m-0">CSS Exam &amp; MPT Prep Hub</h1>
          <p className="text-sm sm:text-base text-white/90 m-0">
            Practise CSS MPT screening MCQs, compulsory &amp; optional subject quizzes with instant explanations, and
            download FPSC past papers.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              onStartQuiz({
                board: 'Competitive Exams',
                count: 20,
                title: 'CSS MPT Full Mock Quiz',
              })
            }
            className="px-6 py-3 rounded-full bg-white text-[#ff6a3d] font-extrabold text-sm cursor-pointer border-0 hover:scale-105 transition-transform"
          >
            Start CSS MPT Mock ({cssCount} Qs) →
          </button>
        </div>
      </div>

      {/* Subject Modules */}
      <div>
        <h2 className="a text-2xl sm:text-3xl font-extrabold mb-1">CSS Compulsory &amp; Optional Tracks</h2>
        <p className="a text-sm text-[var(--mut)] mb-5">Pick any CSS subject track to launch an instant MCQ quiz.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CSS_MODULES.map((m) => (
            <div
              key={m.title}
              onClick={() =>
                onStartQuiz({
                  board: 'Competitive Exams',
                  subject: m.subject,
                  count: 15,
                  title: `${m.title} Practice`,
                })
              }
              className="bb-card interactive a flex flex-col justify-between"
              style={{ '--c': m.color } as React.CSSProperties}
            >
              <div>
                <div
                  className="w-12 h-12 rounded-2xl grid place-items-center text-2xl mb-3"
                  style={{ backgroundColor: `${m.color}20` }}
                >
                  {m.icon}
                </div>
                <div className="text-xs font-bold mb-1" style={{ color: m.color }}>
                  {m.marks}
                </div>
                <h3 className="text-lg font-extrabold mb-1.5">{m.title}</h3>
                <p className="text-sm text-[var(--mut)] leading-relaxed">{m.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 mt-4 text-sm font-bold" style={{ color: m.color }}>
                <Play className="w-3.5 h-3.5" />
                Practise MCQs →
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Related Past Papers */}
      <div className="bb-panel a">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xl font-extrabold">CSS &amp; Competitive Past Papers</h2>
            <p className="text-xs text-[var(--mut)]">Download formatted PDFs or browse all board past papers.</p>
          </div>
          <button type="button" onClick={() => onNavigate('papers')} className="bb-btn gh sm">
            <BookOpen className="w-4 h-4" />
            <span>All Past Papers</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {cssPapers.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs font-bold text-[var(--co)]">
                  {p.paperType} · {p.year} · {p.totalMarks} Marks
                </div>
                <div className="font-bold text-sm mt-0.5">{p.title}</div>
              </div>
              <button type="button" onClick={() => exportClassPaperPdf(p)} className="bb-btn te sm">
                <Download className="w-4 h-4" />
                <span>PDF</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
