import React from 'react';
import { BookOpen, Download, Play } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trPaperType } from '../lib/i18n';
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
    urTitle: 'PECA 2016 اور سائبر قوانین',
    desc: 'Prevention of Electronic Crimes Act sections, electronic forgery, spoofing, critical infrastructure, and investigation warrants.',
    urDesc: 'الیکٹرانک جرائم ایکٹ کی دفعات، الیکٹرانک جعلسازی، اسپوفنگ، اہم انفراسٹرکچر اور تفتیشی وارنٹ۔',
    subject: 'Computer Science',
    color: '#0fb5a8',
    icon: '⚖️',
    weight: '25% Weightage',
    urWeight: '%25 وزن',
  },
  {
    title: 'Digital Forensics & Incident Response',
    urTitle: 'ڈیجیٹل فرانزکس اور انسیڈنٹ ریسپانس',
    desc: 'Chain of custody, SHA-256 hashing, disk imaging, volatile memory forensics, and log correlation.',
    urDesc: 'چین آف کسٹڈی، SHA-256 ہیشنگ، ڈسک امیجنگ، میموری فرانزکس اور لاگ تجزیہ۔',
    subject: 'Computer Science',
    color: '#3b82f6',
    icon: '🔍',
    weight: '25% Weightage',
    urWeight: '%25 وزن',
  },
  {
    title: 'Network Security & Protocols',
    urTitle: 'نیٹ ورک سیکیورٹی اور پروٹوکولز',
    desc: 'TCP/UDP ports, OSI layers, TLS/SSL encryption, firewalls, IDS/IPS, and OWASP web vulnerabilities.',
    urDesc: 'TCP/UDP پورٹس، OSI لیئرز، TLS/SSL انکرپشن، فائر والز اور OWASP ویب خطرات۔',
    subject: 'Computer Science',
    color: '#ec4899',
    icon: '🛡️',
    weight: '20% Weightage',
    urWeight: '%20 وزن',
  },
  {
    title: 'English Comprehension & Precis',
    urTitle: 'انگریزی تفہیم اور پریسی',
    desc: 'Synonyms, antonyms, active/passive voice, prepositions, and official report phrasing.',
    urDesc: 'مترادفات، متضاد، گرامر اور دفتری رپورٹ نویسی کے اصول۔',
    subject: 'English',
    color: '#ff6a3d',
    icon: '📘',
    weight: '15% Weightage',
    urWeight: '%15 وزن',
  },
  {
    title: 'Pakistan Studies & Current Affairs',
    urTitle: 'مطالعہ پاکستان اور حالاتِ حاضرہ',
    desc: 'Constitutional milestones, national security policy, and federal agency governance.',
    urDesc: 'آئینی سنگ میل، قومی سلامتی پالیسی اور وفاقی اداروں کا نظام۔',
    subject: 'Pakistan Studies',
    color: '#16a34a',
    icon: '🇵🇰',
    weight: '10% Weightage',
    urWeight: '%10 وزن',
  },
  {
    title: 'General Knowledge & Analytical Math',
    urTitle: 'جنرل نالج اور تجزیاتی ریاضی',
    desc: 'Ratios, percentages, world organizations, and everyday science reasoning.',
    urDesc: 'تناسب، فیصد، عالمی تنظیمیں اور روزمرہ سائنس کے سوالات۔',
    subject: 'General Knowledge',
    color: '#d97706',
    icon: '⚡',
    weight: '5% Weightage',
    urWeight: '%5 وزن',
  },
];

export const NcciaPrepPage: React.FC<NcciaPrepPageProps> = ({ onStartQuiz, onNavigate }) => {
  const { papers } = useData();
  const { isUrdu, t } = useLanguage();
  const ncciaPapers = papers.filter((p) => p.title.toLowerCase().includes('nccia') || p.board === 'Competitive Exams');

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-8 text-start">
      <div
        className="a rounded-[30px] p-7 sm:p-9 text-white flex flex-wrap items-center justify-between gap-6"
        style={{
          background: 'linear-gradient(125deg, #0fb5a8, #3b82f6 55%, #ec4899)',
        }}
      >
        <div className="max-w-xl space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider opacity-90">
            {t('National Cyber Crime Investigation Agency', 'نیشنل سائبر کرائم انویسٹی گیشن ایجنسی (NCCIA)')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold m-0">
            {t('NCCIA Exam Prep & Mock Tests', 'NCCIA امتحان کی تیاری اور ماک ٹیسٹ')}
          </h1>
          <p className="text-sm sm:text-base text-white/90 m-0">
            {t(
              'Targeted MCQ preparation for Assistant Director (BPS-17), Inspector, Sub-Inspector & Technical Assistant posts covering PECA 2016, Cyber Forensics, Networking & General Ability.',
              'اسسٹنٹ ڈائریکٹر (BPS-17)، انسپکٹر، سب انسپکٹر اور ٹیکنیکل اسسٹنٹ کی اسامیوں کے لیے PECA 2016، سائبر فرانزکس، نیٹ ورکنگ اور جنرل ایبیلیٹی کی تیاری۔'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onStartQuiz({
              board: 'Competitive Exams',
              subject: 'Computer Science',
              count: 15,
              title: t('NCCIA Cyber Wing Mock Test', 'NCCIA سائبر ونگ ماک ٹیسٹ'),
            })
          }
          className="px-6 py-3 rounded-full bg-white text-[#0fb5a8] font-extrabold text-sm cursor-pointer border-0 hover:scale-105 transition-transform"
        >
          {t('Start NCCIA Mock Test →', 'NCCIA ماک ٹیسٹ شروع کریں ←')}
        </button>
      </div>

      {/* Syllabus Cards */}
      <div>
        <h2 className="a text-2xl sm:text-3xl font-extrabold mb-1">
          {t('NCCIA Post-Wise Syllabus Tracks', 'NCCIA نصاب کے اہم شعبے')}
        </h2>
        <p className="a text-sm text-[var(--mut)] mb-5">
          {t(
            'Select any syllabus domain below to practise verified MCQs with detailed explanations.',
            'تفصیلی وضاحت کے ساتھ تصدیق شدہ MCQs کی مشق کے لیے نیچے کوئی بھی شعبہ منتخب کریں۔'
          )}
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
                  title: `NCCIA · ${isUrdu ? track.urTitle : track.title}`,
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
                  {t(track.weight, track.urWeight)}
                </div>
                <h3 className="text-lg font-extrabold mb-1.5">{t(track.title, track.urTitle)}</h3>
                <p className="text-sm text-[var(--mut)] leading-relaxed">{t(track.desc, track.urDesc)}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 mt-4 text-sm font-bold" style={{ color: track.color }}>
                <Play className="w-3.5 h-3.5" />
                {t('Start Practice →', 'پریکٹس شروع کریں ←')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* NCCIA Model Papers */}
      <div className="bb-panel a">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xl font-extrabold">
              {t('NCCIA Model & Past Papers', 'NCCIA ماڈل اور پرانے پرچے')}
            </h2>
            <p className="text-xs text-[var(--mut)]">
              {t(
                'Download printable PDF guides or view full past papers online.',
                'پرنٹ ایبل PDF گائیڈز ڈاؤن لوڈ کریں یا مکمل پرانے پرچے آن لائن دیکھیں۔'
              )}
            </p>
          </div>
          <button type="button" onClick={() => onNavigate('papers')} className="bb-btn gh sm">
            <BookOpen className="w-4 h-4" />
            <span>{t('Open Past Papers', 'پرانے پرچے کھولیں')}</span>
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
                  {trPaperType(p.paperType, isUrdu)} · {p.year} · {p.durationMinutes}{' '}
                  {t('mins', 'منٹ')}
                </div>
                <div className="font-bold text-sm mt-0.5" dir="auto">
                  {p.title}
                </div>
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
