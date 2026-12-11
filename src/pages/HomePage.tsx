import React, { useEffect, useState } from 'react';
import { BOARDS, SUBJECTS } from '../data/syllabusData';
import { useData } from '../context/DataContext';
import type { PageRoute } from '../types';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  onStartQuiz: (config: { board?: string; subject?: string; grade?: string; count: number; title: string }) => void;
  onSearchMcqs: (query: string, board?: string) => void;
}

const ROTATING_WORDS = ['Sindh Board', 'Federal Board', 'Punjab Board', 'O & A Level', 'AKU-EB', 'FPSC'];

function AnimatedCounter({ target }: { target: number }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min((now - start) / 1100, 1);
      setVal(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return <span className="tabular-nums">{val}</span>;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onStartQuiz, onSearchMcqs }) => {
  const { questions, papers } = useData();
  const [wordIdx, setWordIdx] = useState(0);
  const [wordVisible, setWordVisible] = useState(true);
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setWordVisible(false);
      setTimeout(() => {
        setWordIdx((prev) => (prev + 1) % ROTATING_WORDS.length);
        setWordVisible(true);
      }, 280);
    }, 2300);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchMcqs(searchInput.trim());
  };

  return (
    <div>
      {/* Hero Section */}
      <header className="relative overflow-hidden py-14 sm:py-20">
        <div className="bl b1" />
        <div className="bl b2" />
        <div className="bl b3" />

        <div className="w-full px-4 sm:px-6 lg:px-10 relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="a text-sm font-bold text-[var(--co)]">
              Automated MCQs · Board Papers · Instant Analytics
            </div>

            <h1
              className="a font-extrabold leading-[1.03] tracking-tight"
              style={{ fontSize: 'clamp(38px, 6vw, 66px)', textWrap: 'balance' }}
            >
              Master{' '}
              <span
                className="grad"
                style={{
                  opacity: wordVisible ? 1 : 0,
                  transform: wordVisible ? 'none' : 'translateY(12px)',
                }}
              >
                {ROTATING_WORDS[wordIdx]}
              </span>
              <br />
              with smart MCQs
            </h1>

            <p className="a text-lg text-[var(--mut)] leading-relaxed max-w-[520px]">
              Practice board-aligned MCQs, view and download Sindh, Federal, Punjab, O/A Level &amp; AKU-EB class
              papers, get detailed explanations, and export instant PDF performance reports.
            </p>

            <form
              onSubmit={handleSearch}
              className="a flex gap-2 bg-[var(--surface)] p-1.5 rounded-full border border-[var(--ln)] max-w-[500px]"
              style={{ boxShadow: '0 16px 40px -16px rgba(255,106,61,0.45)' }}
            >
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search MCQs, boards, or subjects..."
                className="flex-1 bg-transparent border-0 px-4 text-sm sm:text-base text-[var(--ink)] outline-none min-w-0"
              />
              <button type="submit" className="bb-btn sm">
                Search
              </button>
            </form>

            <div className="a flex flex-wrap gap-2 pt-1">
              {BOARDS.map((b) => (
                <button
                  key={b.name}
                  type="button"
                  onClick={() =>
                    onStartQuiz({
                      board: b.name,
                      count: 10,
                      title: `${b.name} Practice`,
                    })
                  }
                  className="px-4 py-2 rounded-full text-sm font-bold bg-[var(--surface)] text-[var(--ink)] border border-[var(--ln)] hover:bg-[var(--te)] hover:text-white hover:border-[var(--te)] hover:-translate-y-1 transition-all cursor-pointer"
                >
                  {b.shortName}
                </button>
              ))}
            </div>
          </div>

          {/* Floating Stage Cards */}
          <div className="lg:col-span-5 relative h-[360px] hidden sm:block">
            <div className="fc absolute w-[290px] left-0 top-6 z-10">
              <h4 className="text-sm font-extrabold mb-2.5 text-[var(--ink)]">
                Which quantities are conserved in elastic collisions?
              </h4>
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-500 text-xs font-bold mb-2">
                <span className="w-4 h-4 rounded bg-emerald-600 text-white grid place-items-center text-[10px]">
                  ✓
                </span>
                Total linear momentum
              </div>
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[var(--surface-soft)] text-[var(--mut)] text-xs font-semibold mb-2">
                <span className="w-4 h-4 rounded border border-[var(--ln)]" />
                Individual velocity
              </div>
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-500 text-xs font-bold">
                <span className="w-4 h-4 rounded bg-emerald-600 text-white grid place-items-center text-[10px]">
                  ✓
                </span>
                Total kinetic energy
              </div>
            </div>

            <div className="fc f2 absolute w-[175px] right-0 top-0">
              <div className="text-4xl font-extrabold leading-none">
                <AnimatedCounter target={questions.length} />
              </div>
              <div className="font-bold text-sm mt-1.5 opacity-95">Live MCQs</div>
            </div>

            <div className="fc f3 absolute w-[200px] right-2 bottom-4">
              <div className="text-3xl font-extrabold leading-none">94%</div>
              <div className="font-bold text-sm mt-1.5">Instant Analytics &amp; PDF</div>
            </div>
          </div>
        </div>
      </header>

      {/* Daily 10 Banner */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-6">
        <div
          className="a rounded-[30px] p-7 sm:p-9 text-white flex flex-wrap items-center justify-between gap-5 relative overflow-hidden"
          style={{
            background: 'linear-gradient(120deg, var(--co), #ff8a3d 45%, var(--pk))',
          }}
        >
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold mb-1.5">Daily 10 Mixed Board Challenge</h2>
            <p className="text-white/90 text-sm sm:text-base m-0">
              Auto-scored MCQs with step-by-step explanations and instant parent grade alerts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onStartQuiz({ count: 10, title: 'Daily 10 Mixed Challenge' })}
            className="relative z-10 px-6 py-3 rounded-full bg-white text-[var(--co)] font-extrabold text-sm sm:text-base hover:scale-105 transition-transform cursor-pointer border-0"
          >
            Start practice →
          </button>
        </div>
      </section>

      {/* Boards & Syllabi Section */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">Exam Boards &amp; Syllabi</h2>
            <p className="a text-[var(--mut)] mt-1">
              Dedicated MCQ banks and downloadable past papers for Pakistan &amp; Cambridge boards.
            </p>
          </div>
          <button type="button" onClick={() => onNavigate('papers')} className="bb-btn gh sm">
            Browse Class Papers →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BOARDS.map((board) => {
            const qCount = questions.filter((q) => q.board === board.name).length;
            const pCount = papers.filter((p) => p.board === board.name).length;
            return (
              <div
                key={board.name}
                onClick={() => onSearchMcqs('', board.name)}
                className="bb-card interactive a"
                style={{ '--c': board.color } as React.CSSProperties}
              >
                <div
                  className="w-12 h-12 rounded-2xl grid place-items-center text-2xl mb-3.5"
                  style={{ backgroundColor: `${board.color}20` }}
                >
                  {board.icon}
                </div>
                <h3 className="text-xl font-extrabold mb-1">{board.name}</h3>
                <p className="text-xs text-[var(--mut)] mb-2">{board.subtitle}</p>
                <div className="text-xs font-semibold text-[var(--mut)] tabular-nums">
                  {qCount} MCQs · {pCount} Papers
                </div>
                <span className="inline-block mt-3 text-sm font-bold" style={{ color: board.color }}>
                  Explore {board.shortName} →
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Subjects Grid */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-8">
        <h2 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">All Major Subjects</h2>
        <p className="a text-[var(--mut)] mt-1 mb-6">Pick any subject and start an instant timed MCQ session.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {SUBJECTS.map((sub) => {
            const count = questions.filter((q) => q.subject === sub.name).length;
            return (
              <div
                key={sub.name}
                onClick={() =>
                  onStartQuiz({
                    subject: sub.name,
                    count: 10,
                    title: `${sub.name} Practice`,
                  })
                }
                className="bb-card interactive a"
                style={{ '--c': sub.color } as React.CSSProperties}
              >
                <div
                  className="w-12 h-12 rounded-2xl grid place-items-center text-2xl mb-3"
                  style={{ backgroundColor: `${sub.color}20` }}
                >
                  {sub.icon}
                </div>
                <h3 className="text-lg font-extrabold mb-0.5">{sub.name}</h3>
                <p className="text-sm text-[var(--mut)] tabular-nums">{count} questions</p>
                <span className="inline-block mt-2.5 text-sm font-bold" style={{ color: sub.color }}>
                  Practise →
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Stats Strip */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-center text-white">
          <div className="a p-6 rounded-3xl" style={{ background: 'var(--co)' }}>
            <b className="block text-4xl font-extrabold">
              <AnimatedCounter target={questions.length} />
            </b>
            <span className="text-sm font-semibold opacity-95">Total MCQs</span>
          </div>
          <div className="a p-6 rounded-3xl" style={{ background: 'var(--te)' }}>
            <b className="block text-4xl font-extrabold">
              <AnimatedCounter target={BOARDS.length} />
            </b>
            <span className="text-sm font-semibold opacity-95">Exam Boards</span>
          </div>
          <div className="a p-6 rounded-3xl" style={{ background: 'var(--sk)' }}>
            <b className="block text-4xl font-extrabold">
              <AnimatedCounter target={papers.length} />
            </b>
            <span className="text-sm font-semibold opacity-95">Class Papers</span>
          </div>
          <div className="a p-6 rounded-3xl" style={{ background: 'var(--pk)' }}>
            <b className="block text-4xl font-extrabold">100%</b>
            <span className="text-sm font-semibold opacity-95">Auto Analytics</span>
          </div>
        </div>
      </section>
    </div>
  );
};
