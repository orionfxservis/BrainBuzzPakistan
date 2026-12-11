import React from 'react';
import { ArrowRight, BookOpen, FileText } from 'lucide-react';
import { useData } from '../context/DataContext';
import type { ActiveQuizConfig } from './QuizPage';
import type { PageRoute } from '../types';

interface WhatsNewPageProps {
  onStartQuiz: (config: ActiveQuizConfig) => void;
  onNavigate: (route: PageRoute) => void;
}

const UPDATES = [
  {
    status: 'New Syllabus',
    date: 'Dec 2026',
    title: 'Federal Board (FBISE) 2026 SLO Model Papers Added',
    desc: 'Updated Grade 9–12 Mathematics, Physics, Chemistry, and Computer Science SLO conceptual MCQs & downloadable PDF model papers.',
    color: '#0fb5a8',
    actionLabel: 'Practise FBISE MCQs',
    board: 'Federal Board',
    route: 'papers' as PageRoute,
  },
  {
    status: 'Live Update',
    date: 'Dec 2026',
    title: 'Sindh Board (BSEK / BIEK) Matric & Inter Past Papers',
    desc: 'Added Physics Part-II and Chemistry Part-II annual & model papers with section-wise marking schemes.',
    color: '#ff6a3d',
    actionLabel: 'Practise Sindh Board',
    board: 'Sindh Board',
    route: 'papers' as PageRoute,
  },
  {
    status: 'Exam Prep',
    date: 'Dec 2026',
    title: 'CSS MPT 2026 & NCCIA Cyber Wing Question Banks',
    desc: 'New PECA 2016, Digital Forensics, 1973 Constitution, and Everyday Science MCQs with instant explanations.',
    color: '#3b82f6',
    actionLabel: 'Try CSS / NCCIA Quiz',
    board: 'Competitive Exams',
    route: 'css-prep' as PageRoute,
  },
  {
    status: 'Medical & CAIE',
    date: 'Dec 2026',
    title: 'Aga Khan University (AKU-EB) & Cambridge O/A Level Sets',
    desc: 'Added AKU Entry Test Biology & Chemistry reasoning MCQs plus CAIE 9702 Physics & 4024 Maths structured guides.',
    color: '#ec4899',
    actionLabel: 'Practise AKU-EB',
    board: 'Aga Khan University',
    route: 'papers' as PageRoute,
  },
  {
    status: 'Platform Feature',
    date: 'Dec 2026',
    title: 'Automated PDF Reports & Parent Email Alerts',
    desc: 'Download detailed question-by-question PDF reports and notify parents automatically when teachers mark or post grades.',
    color: '#16a34a',
    actionLabel: 'Open Dashboard',
    board: undefined,
    route: 'dashboard' as PageRoute,
  },
  {
    status: 'Punjab BISE',
    date: 'Dec 2026',
    title: 'Punjab Board (BISE Lahore / Rawalpindi) 2026 Guess & Past Papers',
    desc: 'Updated Grade 9 Biology, Grade 10 Maths, and Grade 12 English & Computer Science MCQ sets.',
    color: '#d97706',
    actionLabel: 'Practise Punjab Board',
    board: 'Punjab Board',
    route: 'papers' as PageRoute,
  },
];

export const WhatsNewPage: React.FC<WhatsNewPageProps> = ({ onStartQuiz, onNavigate }) => {
  const { questions, papers } = useData();
  const customQuestions = questions.filter((q) => !q.id.startsWith('seed_')).slice(0, 6);
  const customPapers = papers.filter((p) => !p.id.startsWith('paper_')).slice(0, 4);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-8">
      <div>
        <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">What&apos;s New on BrainBuzzPakistan</h1>
        <p className="a text-[var(--mut)] mt-1">
          Latest board syllabus updates, newly added past papers, CSS &amp; NCCIA announcements, and platform features.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {UPDATES.map((item) => (
          <div
            key={item.title}
            className="bb-card a flex flex-col justify-between"
            style={{ '--c': item.color } as React.CSSProperties}
          >
            <div>
              <div className="text-xs font-bold mb-2" style={{ color: item.color }}>
                {item.status} · {item.date}
              </div>
              <h2 className="text-lg font-extrabold leading-snug mb-2">{item.title}</h2>
              <p className="text-sm text-[var(--mut)] leading-relaxed">{item.desc}</p>
            </div>

            <div className="pt-4 mt-4 border-t border-[var(--ln)] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  item.board
                    ? onStartQuiz({ board: item.board, count: 10, title: `${item.board} Latest Set` })
                    : onNavigate(item.route)
                }
                className="inline-flex items-center gap-1.5 text-sm font-bold bg-transparent border-0 cursor-pointer p-0"
                style={{ color: item.color }}
              >
                <span>{item.actionLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate(item.route)}
                className="text-xs font-semibold text-[var(--mut)] hover:text-[var(--ink)] bg-transparent border-0 cursor-pointer"
              >
                View Page
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Live Teacher-Published Additions */}
      {(customQuestions.length > 0 || customPapers.length > 0) && (
        <div className="bb-panel a space-y-4">
          <h2 className="text-xl font-extrabold">Recently Published by Teachers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customPapers.map((p) => (
              <div
                key={p.id}
                onClick={() => onNavigate('papers')}
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-center gap-3 cursor-pointer hover:border-[var(--co)]"
              >
                <FileText className="w-5 h-5 text-[var(--co)] shrink-0" />
                <div>
                  <div className="text-xs text-[var(--mut)] font-semibold">
                    New Paper · {p.board} · {p.grade}
                  </div>
                  <div className="font-bold text-sm">{p.title}</div>
                </div>
              </div>
            ))}
            {customQuestions.map((q) => (
              <div
                key={q.id}
                onClick={() => onStartQuiz({ board: q.board, subject: q.subject, count: 10, title: `${q.subject} Latest` })}
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-center gap-3 cursor-pointer hover:border-[var(--te)]"
              >
                <BookOpen className="w-5 h-5 text-[var(--te)] shrink-0" />
                <div>
                  <div className="text-xs text-[var(--mut)] font-semibold">
                    New MCQ · {q.board} · {q.subject}
                  </div>
                  <div className="font-bold text-sm line-clamp-1">{q.questionText}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
