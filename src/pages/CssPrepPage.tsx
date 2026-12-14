import React from 'react';
import { BookOpen, Download, Play } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { trPaperType } from '../lib/i18n';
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
    urTitle: 'CSS ایم پی ٹی (ابتدائی اسکریننگ ٹیسٹ)',
    desc: '200-mark MCQ screening test covering English, Urdu, Islamic Studies, General Abilities, and Current Affairs.',
    urDesc: 'انگریزی، اردو، اسلامیات، جنرل ایبیلیٹیز اور حالاتِ حاضرہ پر مشتمل 200 نمبروں کا اسکریننگ ٹیسٹ۔',
    subject: undefined,
    color: '#ff6a3d',
    icon: '🎯',
    marks: '200 MCQs · 33% Passing',
    urMarks: '200 MCQs · %33 پاسنگ نمبر',
  },
  {
    title: 'General Science & Ability (GSA)',
    urTitle: 'جنرل سائنس اینڈ ایبیلیٹی (GSA)',
    desc: 'Physical sciences, biological sciences, environmental science, and quantitative analytical reasoning.',
    urDesc: 'طبیعی و حیاتیاتی سائنس، ماحولیاتی سائنس اور مقداری تجزیاتی استدلال۔',
    subject: 'General Knowledge',
    color: '#0fb5a8',
    icon: '🔬',
    marks: '100 Marks · Compulsory',
    urMarks: '100 نمبر · لازمی پرچہ',
  },
  {
    title: 'Pakistan Affairs',
    urTitle: 'امورِ پاکستان (Pakistan Affairs)',
    desc: 'Pre-partition history, 1973 Constitution, foreign policy, economy, and national challenges.',
    urDesc: 'تحریکِ آزادی، 1973 کا آئین، خارجہ پالیسی، معیشت اور قومی مسائل۔',
    subject: 'Pakistan Studies',
    color: '#16a34a',
    icon: '🇵🇰',
    marks: '100 Marks · Compulsory',
    urMarks: '100 نمبر · لازمی پرچہ',
  },
  {
    title: 'English Precis & Composition',
    urTitle: 'انگلش پریسی اینڈ کمپوزیشن',
    desc: 'Vocabulary, grammar correction, idioms, comprehension, pair of words, and precis structure.',
    urDesc: 'الفاظ، گرامر کی درستی، محاورات، تفہیم اور پریسی رائٹنگ کے اصول۔',
    subject: 'English',
    color: '#3b82f6',
    icon: '✍️',
    marks: '100 Marks · Compulsory',
    urMarks: '100 نمبر · لازمی پرچہ',
  },
  {
    title: 'Islamic Studies',
    urTitle: 'اسلامیات (Islamic Studies)',
    desc: 'Quranic teachings, Seerah, Islamic jurisprudence, governance, and comparative ethics.',
    urDesc: 'قرآنی تعلیمات، سیرتِ طیبہؐ، فقہ، نظامِ حکومت اور اخلاقیات۔',
    subject: 'Islamic Studies',
    color: '#d97706',
    icon: '🕌',
    marks: '100 Marks · Compulsory',
    urMarks: '100 نمبر · لازمی پرچہ',
  },
  {
    title: 'Optional: Economics & CS',
    urTitle: 'اختیاری: معاشیات اور کمپیوٹر سائنس',
    desc: 'Macro/microeconomics, international trade, algorithms, networking, and database systems.',
    urDesc: 'مائیکرو/میکرو اکنامکس، بین الاقوامی تجارت، الگورتھمز، نیٹ ورکنگ اور ڈیٹابیس۔',
    subject: 'Computer Science',
    color: '#ec4899',
    icon: '📊',
    marks: '100–200 Marks · Optional',
    urMarks: '100–200 نمبر · اختیاری',
  },
];

export const CssPrepPage: React.FC<CssPrepPageProps> = ({ onStartQuiz, onNavigate }) => {
  const { papers, questions } = useData();
  const { isUrdu, t } = useLanguage();
  const cssPapers = papers.filter((p) => p.title.toLowerCase().includes('css') || p.board === 'Competitive Exams');
  const cssCount = questions.filter((q) => q.board === 'Competitive Exams').length;

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-8 text-start">
      <div
        className="a rounded-[30px] p-7 sm:p-9 text-white flex flex-wrap items-center justify-between gap-6"
        style={{
          background: 'linear-gradient(125deg, #ff6a3d, #ff9a3d 55%, #ec4899)',
        }}
      >
        <div className="max-w-xl space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider opacity-90">
            {t('FPSC Central Superior Services', 'وفاقی پبلک سروس کمیشن (CSS)')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold m-0">
            {t('CSS Exam & MPT Prep Hub', 'CSS امتحان اور MPT تیاری کا مرکز')}
          </h1>
          <p className="text-sm sm:text-base text-white/90 m-0">
            {t(
              'Practise CSS MPT screening MCQs, compulsory & optional subject quizzes with instant explanations, and download FPSC past papers.',
              'CSS MPT اسکریننگ، لازمی و اختیاری مضامین کے MCQs کی فوری وضاحت کے ساتھ مشق کریں اور پرانے پرچے ڈاؤن لوڈ کریں۔'
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              onStartQuiz({
                board: 'Competitive Exams',
                count: 20,
                title: t('CSS MPT Full Mock Quiz', 'CSS MPT مکمل ماک کوئز'),
              })
            }
            className="px-6 py-3 rounded-full bg-white text-[#ff6a3d] font-extrabold text-sm cursor-pointer border-0 hover:scale-105 transition-transform"
          >
            {t(`Start CSS MPT Mock (${cssCount} Qs) →`, `CSS MPT ماک ٹیسٹ شروع کریں (${cssCount} سوالات) ←`)}
          </button>
        </div>
      </div>

      {/* Subject Modules */}
      <div>
        <h2 className="a text-2xl sm:text-3xl font-extrabold mb-1">
          {t('CSS Compulsory & Optional Tracks', 'CSS لازمی اور اختیاری مضامین')}
        </h2>
        <p className="a text-sm text-[var(--mut)] mb-5">
          {t('Pick any CSS subject track to launch an instant MCQ quiz.', 'فوری MCQ کوئز شروع کرنے کے لیے کوئی بھی مضمون منتخب کریں۔')}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CSS_MODULES.map((m) => (
            <div
              key={m.title}
              onClick={() =>
                onStartQuiz({
                  board: 'Competitive Exams',
                  subject: m.subject,
                  count: 15,
                  title: `${isUrdu ? m.urTitle : m.title} ${t('Practice', 'پریکٹس')}`,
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
                  {t(m.marks, m.urMarks)}
                </div>
                <h3 className="text-lg font-extrabold mb-1.5">{t(m.title, m.urTitle)}</h3>
                <p className="text-sm text-[var(--mut)] leading-relaxed">{t(m.desc, m.urDesc)}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 mt-4 text-sm font-bold" style={{ color: m.color }}>
                <Play className="w-3.5 h-3.5" />
                {t('Practise MCQs →', 'MCQs مشق شروع کریں ←')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Related Past Papers */}
      <div className="bb-panel a">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xl font-extrabold">
              {t('CSS & Competitive Past Papers', 'CSS اور مسابقتی پرانے پرچے')}
            </h2>
            <p className="text-xs text-[var(--mut)]">
              {t('Download formatted PDFs or browse all board past papers.', 'PDF پرچے ڈاؤن لوڈ کریں یا تمام پرانے پرچے دیکھیں۔')}
            </p>
          </div>
          <button type="button" onClick={() => onNavigate('papers')} className="bb-btn gh sm">
            <BookOpen className="w-4 h-4" />
            <span>{t('All Past Papers', 'تمام پرانے پرچے')}</span>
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
                  {trPaperType(p.paperType, isUrdu)} · {p.year} · {p.totalMarks} {t('Marks', 'نمبر')}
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
