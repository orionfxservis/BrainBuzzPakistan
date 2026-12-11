import React from 'react';
import { BookOpen, Download, Play } from 'lucide-react';
import { useData } from '../context/DataContext';
import { exportClassPaperPdf } from '../lib/pdfExport';
import type { ActiveQuizConfig } from './QuizPage';
import type { PageRoute } from '../types';

interface NcciaPrepPageProps {
  onStartQuiz: (config: ActiveQuizConfig) => void;
  onNavigate: (route: PageRoute) => void;
}

const NCCIA_TRACKS = [
  {
    title: 'PECA 2016 & Cyber Law',
    desc: 'Prevention of Electronic Crimes Act sections, electronic forgery, spoofing, critical infrastructure, and investigation warrants.',
    subject: 'Computer Science',
    color: '#0fb5a8',
    icon: '⚖️',
    weight: '25% Weightage',
  },
  {
    title: 'Digital Forensics & Incident Response',
    desc: 'Chain of custody, SHA-256 hashing, disk imaging, volatile memory forensics, and log correlation.',
    subject: 'Computer Science',
    color: '#3b82f6',
    icon: '🔍',
    weight: '25% Weightage',
  },
  {
    title: 'Network Security & Protocols',
    desc: 'TCP/UDP ports, OSI layers, TLS/SSL encryption, firewalls, IDS/IPS, and OWASP web vulnerabilities.',
    subject: 'Computer Science',
    color: '#ec4899',
    icon: '🛡️',
    weight: '20% Weightage',
  },
  {
    title: 'English Comprehension & Precis',
    desc: 'Synonyms, antonyms, active/passive voice, prepositions, and official report phrasing.',
    subject: 'English',
    color: '#ff6a3d',
    icon: '📘',
    weight: '15% Weightage',
  },
  {
    title: 'Pakistan Studies & Current Affairs',
    desc: 'Constitutional milestones, national security policy, and federal agency governance.',
    subject: 'Pakistan Studies',
    color: '#16a34a',
    icon: '🇵🇰',
    weight: '10% Weightage',
  },
  {
    title: 'General Knowledge & Analytical Math',
    desc: 'Ratios, percentages, world organizations, and everyday science reasoning.',
    subject: 'General Knowledge',
    color: '#d97706',
    icon: '⚡',
    weight: '5% Weightage',
  },
];

export const NcciaPrepPage: React.FC<NcciaPrepPageProps> = ({ onStartQuiz, onNavigate }) => {
  const { papers } = useData();
  const ncciaPapers = papers.filter((p) => p.title.toLowerCase().includes('nccia') || p.board === 'Competitive Exams');

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-8">
      <div
        className="a rounded-[30px] p-7 sm:p-9 text-white flex flex-wrap items-center justify-between gap-6"
        style={{
          background: 'linear-gradient(125deg, #0fb5a8, #3b82f6 55%, #ec4899)',
        }}
      >
        <div className="max-w-xl space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider opacity-90">
            National Cyber Crime Investigation Agency
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold m-0">NCCIA Exam Prep &amp; Mock Tests</h1>
          <p className="text-sm sm:text-base text-white/90 m-0">
            Targeted MCQ preparation for Assistant Director (BPS-17), Inspector, Sub-Inspector &amp; Technical Assistant
            posts covering PECA 2016, Cyber Forensics, Networking &amp; General Ability.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onStartQuiz({
              board: 'Competitive Exams',
              subject: 'Computer Science',
              count: 15,
              title: 'NCCIA Cyber Wing Mock Test',
            })
          }
          className="px-6 py-3 rounded-full bg-white text-[#0fb5a8] font-extrabold text-sm cursor-pointer border-0 hover:scale-105 transition-transform"
        >
          Start NCCIA Mock Test →
        </button>
      </div>

      {/* Syllabus Cards */}
      <div>
        <h2 className="a text-2xl sm:text-3xl font-extrabold mb-1">NCCIA Post-Wise Syllabus Tracks</h2>
        <p className="a text-sm text-[var(--mut)] mb-5">
          Select any syllabus domain below to practise verified MCQs with detailed explanations.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {NCCIA_TRACKS.map((track) => (
            <div
              key={track.title}
              onClick={() =>
                onStartQuiz({
                  board: 'Competitive Exams',
                  subject: track.subject,
                  count: 10,
                  title: `NCCIA · ${track.title}`,
                })
              }
              className="bb-card interactive a flex flex-col justify-between"
              style={{ '--c': track.color } as React.CSSProperties}
            >
              <div>
                <div
                  className="w-12 h-12 rounded-2xl grid place-items-center text-2xl mb-3"
                  style={{ backgroundColor: `${track.color}20` }}
                >
                  {track.icon}
                </div>
                <div className="text-xs font-bold mb-1" style={{ color: track.color }}>
                  {track.weight}
                </div>
                <h3 className="text-lg font-extrabold mb-1.5">{track.title}</h3>
                <p className="text-sm text-[var(--mut)] leading-relaxed">{track.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 mt-4 text-sm font-bold" style={{ color: track.color }}>
                <Play className="w-3.5 h-3.5" />
                Start Practice →
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* NCCIA Model Papers */}
      <div className="bb-panel a">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xl font-extrabold">NCCIA Model &amp; Past Papers</h2>
            <p className="text-xs text-[var(--mut)]">Download printable PDF guides or view full past papers online.</p>
          </div>
          <button type="button" onClick={() => onNavigate('papers')} className="bb-btn gh sm">
            <BookOpen className="w-4 h-4" />
            <span>Open Past Papers</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ncciaPapers.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs font-bold text-[var(--te)]">
                  {p.paperType} · {p.year} · {p.durationMinutes} mins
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
