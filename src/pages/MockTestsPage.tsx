import React from 'react';
import type { ActiveQuizConfig } from './QuizPage';

interface MockTestsPageProps {
  onStartQuiz: (config: ActiveQuizConfig) => void;
}

const MOCK_EXAMS: Array<{
  title: string;
  desc: string;
  icon: string;
  color: string;
  board?: string;
  grade?: string;
  count: number;
}> = [
  {
    title: 'Sindh Board Matric & Inter Mock',
    desc: 'BSEK & BIEK Physics, Chemistry, Biology, Mathematics & Computer Science MCQs.',
    icon: '🏛️',
    color: '#ff6a3d',
    board: 'Sindh Board',
    count: 15,
  },
  {
    title: 'Federal Board (FBISE) SLO Mock',
    desc: 'Conceptual Student Learning Outcome (SLO) assessment across Grade 9–12.',
    icon: '📘',
    color: '#0fb5a8',
    board: 'Federal Board',
    count: 15,
  },
  {
    title: 'Punjab Board (BISE) Full Mock',
    desc: 'BISE Lahore & Punjab syllabus test covering Science, English & Pak Studies.',
    icon: '🌾',
    color: '#16a34a',
    board: 'Punjab Board',
    count: 15,
  },
  {
    title: 'Cambridge O & A Level Mock',
    desc: 'CAIE GCE O-Level, AS & A2 Physics, Chemistry, Maths, Economics & Accounting.',
    icon: '🎓',
    color: '#3b82f6',
    board: 'O & A Level',
    count: 15,
  },
  {
    title: 'AKU-EB & AKU Entry Test Mock',
    desc: 'Aga Khan University Examination Board & Medical College Admission reasoning set.',
    icon: '🔬',
    color: '#ec4899',
    board: 'Aga Khan University',
    count: 15,
  },
  {
    title: 'FPSC / PPSC / NTS / FIA Mock',
    desc: 'Competitive government job exam simulation with English, GK, Islamic & Pak Studies.',
    icon: '🕵️',
    color: '#d97706',
    board: 'Competitive Exams',
    count: 20,
  },
];

export const MockTestsPage: React.FC<MockTestsPageProps> = ({ onStartQuiz }) => {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9">
      <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">Board &amp; Competitive Mock Tests</h1>
      <p className="a text-[var(--mut)] mt-1 mb-7">
        Launch a timed assessment aligned to your exact board syllabus with automated reports.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {MOCK_EXAMS.map((exam) => (
          <div
            key={exam.title}
            onClick={() =>
              onStartQuiz({
                board: exam.board,
                grade: exam.grade,
                count: exam.count,
                title: exam.title,
                mode: 'mock',
              })
            }
            className="bb-card interactive a flex flex-col justify-between"
            style={{ '--c': exam.color } as React.CSSProperties}
          >
            <div>
              <div
                className="w-12 h-12 rounded-2xl grid place-items-center text-2xl mb-4"
                style={{ backgroundColor: `${exam.color}20` }}
              >
                {exam.icon}
              </div>
              <h3 className="text-xl font-extrabold mb-1.5">{exam.title}</h3>
              <p className="text-sm text-[var(--mut)] leading-relaxed">{exam.desc}</p>
            </div>
            <span className="inline-block mt-4 text-sm font-bold" style={{ color: exam.color }}>
              Start timed mock →
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
