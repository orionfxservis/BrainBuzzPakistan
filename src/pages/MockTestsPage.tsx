import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { ActiveQuizConfig } from './QuizPage';

interface MockTestsPageProps {
  onStartQuiz: (config: ActiveQuizConfig) => void;
}

const MOCK_EXAMS: Array<{
  title: string;
  urTitle: string;
  desc: string;
  urDesc: string;
  icon: string;
  color: string;
  board?: string;
  grade?: string;
  count: number;
}> = [
  {
    title: 'Sindh Board Matric & Inter Mock',
    urTitle: 'سندھ بورڈ میٹرک اور انٹر ماک ٹیسٹ',
    desc: 'BSEK & BIEK Physics, Chemistry, Biology, Mathematics & Computer Science MCQs.',
    urDesc: 'کراچی و سندھ بورڈز کے فزکس، کیمسٹری، بائیولوجی، ریاضی اور کمپیوٹر سائنس MCQs۔',
    icon: '🏛️',
    color: '#ff6a3d',
    board: 'Sindh Board',
    count: 15,
  },
  {
    title: 'Federal Board (FBISE) SLO Mock',
    urTitle: 'فیڈرل بورڈ (FBISE) SLO ماک ٹیسٹ',
    desc: 'Conceptual Student Learning Outcome (SLO) assessment across Grade 9–12.',
    urDesc: 'جماعت 9 تا 12 کے لیے SLO پر مبنی تصوراتی امتحانی تیاری۔',
    icon: '📘',
    color: '#0fb5a8',
    board: 'Federal Board',
    count: 15,
  },
  {
    title: 'Punjab Board (BISE) Full Mock',
    urTitle: 'پنجاب بورڈ (BISE) مکمل ماک ٹیسٹ',
    desc: 'BISE Lahore & Punjab syllabus test covering Science, English & Pak Studies.',
    urDesc: 'لاہور و پنجاب بورڈ نصاب کے مطابق سائنس، انگریزی اور مطالعہ پاکستان ٹیسٹ۔',
    icon: '🌾',
    color: '#16a34a',
    board: 'Punjab Board',
    count: 15,
  },
  {
    title: 'Cambridge O & A Level Mock',
    urTitle: 'کیمبرج او اور اے لیول ماک ٹیسٹ',
    desc: 'CAIE GCE O-Level, AS & A2 Physics, Chemistry, Maths, Economics & Accounting.',
    urDesc: 'کیمبرج او لیول، AS اور A2 فزکس، کیمسٹری، ریاضی، معاشیات اور اکاؤنٹنگ۔',
    icon: '🎓',
    color: '#3b82f6',
    board: 'O & A Level',
    count: 15,
  },
  {
    title: 'AKU-EB & AKU Entry Test Mock',
    urTitle: 'آغا خان بورڈ اور AKU انٹری ٹیسٹ ماک',
    desc: 'Aga Khan University Examination Board & Medical College Admission reasoning set.',
    urDesc: 'آغا خان یونیورسٹی ایگزامینیشن بورڈ اور میڈیکل کالج انٹری ٹیسٹ سیٹ۔',
    icon: '🔬',
    color: '#ec4899',
    board: 'Aga Khan University',
    count: 15,
  },
  {
    title: 'FPSC / PPSC / NTS / FIA Mock',
    urTitle: 'FPSC / PPSC / NTS / FIA ماک ٹیسٹ',
    desc: 'Competitive government job exam simulation with English, GK, Islamic & Pak Studies.',
    urDesc: 'مقابلے کے سرکاری امتحانات کے لیے انگریزی، جنرل نالج، اسلامیات اور مطالعہ پاکستان۔',
    icon: '🕵️',
    color: '#d97706',
    board: 'Competitive Exams',
    count: 20,
  },
];

export const MockTestsPage: React.FC<MockTestsPageProps> = ({ onStartQuiz }) => {
  const { isUrdu, t } = useLanguage();

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 text-start">
      <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight">
        {t('Board & Competitive Mock Tests', 'بورڈ اور مسابقتی ماک ٹیسٹ')}
      </h1>
      <p className="a text-[var(--mut)] mt-1 mb-7">
        {t(
          'Launch a timed assessment aligned to your exact board syllabus with automated reports.',
          'اپنے تعلیمی بورڈ کے عین مطابق ٹائمڈ امتحان شروع کریں اور خودکار رپورٹ حاصل کریں۔'
        )}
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
                title: isUrdu ? exam.urTitle : exam.title,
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
              <h3 className="text-xl font-extrabold mb-1.5">{t(exam.title, exam.urTitle)}</h3>
              <p className="text-sm text-[var(--mut)] leading-relaxed">{t(exam.desc, exam.urDesc)}</p>
            </div>
            <span className="inline-block mt-4 text-sm font-bold" style={{ color: exam.color }}>
              {t('Start timed mock →', 'ٹائمڈ ماک ٹیسٹ شروع کریں ←')}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
