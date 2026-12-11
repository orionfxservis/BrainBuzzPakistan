import React from 'react';
import { Award, BarChart3, BookOpen, CheckCircle2, FileText, GraduationCap, ShieldCheck } from 'lucide-react';
import { BOARDS, SUBJECTS } from '../data/syllabusData';
import { useData } from '../context/DataContext';
import type { PageRoute } from '../types';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { questions, papers } = useData();

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-8">
      {/* Hero Banner */}
      <div className="bb-panel a space-y-4">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
          About BrainBuzzPakistan
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight m-0">
          Built for Pakistan&apos;s Board &amp; Competitive Exam Learners
        </h1>
        <p className="text-sm sm:text-base text-[var(--mut)] leading-relaxed max-w-3xl m-0">
          BrainBuzzPakistan is an independent, privately run online MCQ practice and academic assessment platform
          designed to help students across Pakistan prepare confidently for school board examinations, Cambridge
          assessments, medical entry prep, and national competitive tests (CSS &amp; NCCIA).
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" onClick={() => onNavigate('mcqs')} className="bb-btn sm">
            Explore MCQs Bank →
          </button>
          <button type="button" onClick={() => onNavigate('quiz')} className="bb-btn te sm">
            Start Practice / Mock Quiz
          </button>
          <button type="button" onClick={() => onNavigate('contact')} className="bb-btn gh sm">
            Contact Us
          </button>
        </div>
      </div>

      {/* Live Coverage Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bb-card a text-center" style={{ '--c': '#ff6a3d' } as React.CSSProperties}>
          <div className="text-3xl font-extrabold text-[var(--co)] tabular-nums">{questions.length}+</div>
          <div className="text-xs sm:text-sm font-bold text-[var(--mut)] mt-1">MCQs &amp; Explanations</div>
        </div>
        <div className="bb-card a text-center" style={{ '--c': '#0fb5a8' } as React.CSSProperties}>
          <div className="text-3xl font-extrabold text-[var(--te)] tabular-nums">{BOARDS.length}</div>
          <div className="text-xs sm:text-sm font-bold text-[var(--mut)] mt-1">Boards &amp; Exam Tracks</div>
        </div>
        <div className="bb-card a text-center" style={{ '--c': '#3b82f6' } as React.CSSProperties}>
          <div className="text-3xl font-extrabold text-[var(--sk)] tabular-nums">{SUBJECTS.length}</div>
          <div className="text-xs sm:text-sm font-bold text-[var(--mut)] mt-1">Major Subjects</div>
        </div>
        <div className="bb-card a text-center" style={{ '--c': '#ec4899' } as React.CSSProperties}>
          <div className="text-3xl font-extrabold text-[var(--pk)] tabular-nums">{papers.length}+</div>
          <div className="text-xs sm:text-sm font-bold text-[var(--mut)] mt-1">Downloadable Past Papers</div>
        </div>
      </div>

      {/* What We Offer */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[
          {
            icon: BookOpen,
            color: '#ff6a3d',
            title: 'Multi-Board Syllabi',
            desc: 'Curated MCQ banks and study guides for Sindh Board, Federal Board (FBISE), Punjab Board, Cambridge O & A Level, Aga Khan University (AKU-EB), CSS, and NCCIA.',
          },
          {
            icon: GraduationCap,
            color: '#0fb5a8',
            title: 'Practice & Mock Test Modes',
            desc: 'Learn at your own pace with instant answer feedback in Practice Mode, or simulate exam pressure with countdown timers in Mock Test Mode.',
          },
          {
            icon: FileText,
            color: '#3b82f6',
            title: 'Online & PDF Past Papers',
            desc: 'Read board past papers, model papers, and syllabus guides online or export clean formatted PDF copies anytime.',
          },
          {
            icon: BarChart3,
            color: '#16a34a',
            title: 'Instant Analytics & PDF Reports',
            desc: 'Every quiz auto-grades immediately, highlights subject mastery trends, and exports detailed question-by-question PDF scorecards.',
          },
          {
            icon: ShieldCheck,
            color: '#ec4899',
            title: 'Teacher & Admin Studio',
            desc: 'Authorized teachers assigned by standard create 2-to-5 option MCQs, review submissions, and post feedback with parent email alerts.',
          },
          {
            icon: Award,
            color: '#d97706',
            title: 'Transparent & Independent',
            desc: 'BrainBuzzPakistan is privately operated for study preparation only. We encourage learners to always verify official exam schedules on government portals.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bb-card a space-y-2.5"
              style={{ '--c': item.color } as React.CSSProperties}
            >
              <div
                className="w-11 h-11 rounded-2xl grid place-items-center"
                style={{ backgroundColor: `${item.color}20`, color: item.color }}
              >
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-extrabold m-0">{item.title}</h2>
              <p className="text-sm text-[var(--mut)] leading-relaxed m-0">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Boards Covered Summary */}
      <div className="bb-panel a space-y-4">
        <h2 className="text-xl font-extrabold m-0">Supported Boards &amp; Competitive Exams</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BOARDS.map((b) => (
            <div
              key={b.name}
              className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: b.color }} />
              <div>
                <div className="font-extrabold text-sm">{b.name}</div>
                <div className="text-xs text-[var(--mut)]">{b.subtitle}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
