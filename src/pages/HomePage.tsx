import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Flame,
  GraduationCap,
  School,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { MetricStrip, SectionHeader } from '../components/ui/PlatformUI';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { BOARDS, SUBJECTS } from '../data/syllabusData';
import type { PageRoute } from '../types';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  onStartQuiz: (config: {
    board?: string;
    subject?: string;
    grade?: string;
    mode?: 'practice' | 'mock';
    count: number;
    title: string;
  }) => void;
  onSearchMcqs: (query: string, board?: string, grade?: string) => void;
}

const ROTATING_WORDS_EN = ['Sindh Board', 'Federal Board', 'Punjab Board', 'O & A Level', 'AKU-EB', 'CSS & FPSC'];
const ROTATING_WORDS_UR = ['سندھ بورڈ', 'فیڈرل بورڈ', 'پنجاب بورڈ', 'او اور اے لیول', 'آغا خان بورڈ', 'CSS و FPSC'];

const SUBJECT_URDU_LABELS: Record<string, string> = {
  Physics: 'طبیعیات',
  Chemistry: 'کیمیا',
  Biology: 'حیاتیات',
  Mathematics: 'ریاضی',
  'Computer Science': 'کمپیوٹر سائنس',
  English: 'انگریزی',
  'Pakistan Studies': 'مطالعہ پاکستان',
  'Islamic Studies': 'اسلامیات',
  Economics: 'معاشیات',
  Accounting: 'اکاؤنٹنگ',
  'General Knowledge': 'عمومی معلومات',
  'Current Affairs': 'حالاتِ حاضرہ',
  'Everyday Science': 'روزمرہ سائنس',
  Urdu: 'اردو',
};

const LEARNING_PATHWAYS: Array<{
  route: PageRoute;
  title: string;
  urduTitle: string;
  descEn: string;
  descUr: string;
  color: string;
  icon: string;
}> = [
  {
    route: 'classes',
    title: 'Classes',
    urduTitle: 'جماعتیں',
    descEn: 'Grade 9–12, O/A Level & General class pathways',
    descUr: 'نہم تا بارہویں، او/اے لیول اور جنرل کلاسز',
    color: '#ff6a3d',
    icon: '🏫',
  },
  {
    route: 'boards',
    title: 'Boards',
    urduTitle: 'تعلیمی بورڈز',
    descEn: 'Sindh, Federal, Punjab, AKU-EB & CAIE syllabi',
    descUr: 'سندھ، فیڈرل، پنجاب، آغا خان اور کیمبرج نصاب',
    color: '#0fb5a8',
    icon: '📘',
  },
  {
    route: 'subjects',
    title: 'Subjects',
    urduTitle: 'مضامین و ابواب',
    descEn: '14 core subjects organized by chapter',
    descUr: '14 بنیادی مضامین اور ابواب کے لحاظ سے تیاری',
    color: '#3b82f6',
    icon: '📚',
  },
  {
    route: 'study-resources',
    title: 'Study Resources',
    urduTitle: 'اسٹڈی نوٹس',
    descEn: 'Bilingual notes, formula sheets & guides',
    descUr: 'انگریزی و اردو نوٹس، فارمولا شیٹس اور گائیڈز',
    color: '#16a34a',
    icon: '📝',
  },
  {
    route: 'daily-challenge',
    title: 'Daily Challenge',
    urduTitle: 'ڈیلی چیلنج',
    descEn: 'Today’s 5-question sprint & study streak',
    descUr: 'آج کے 5 منتخب سوالات اور روزانہ اسٹرک',
    color: '#f59e0b',
    icon: '🔥',
  },
  {
    route: 'leaderboard',
    title: 'Leaderboard',
    urduTitle: 'لیڈربورڈ',
    descEn: 'Student rankings, points & achievement badges',
    descUr: 'طلباء کی رینکنگ، پوائنٹس اور اعزازی بیجز',
    color: '#ec4899',
    icon: '🏆',
  },
  {
    route: 'css-prep',
    title: 'Competitive Exams',
    urduTitle: 'مسابقتی امتحانات',
    descEn: 'CSS MPT, FPSC, NTS & FIA/NCCIA hubs',
    descUr: 'CSS، FPSC، NTS اور FIA/NCCIA کی مکمل تیاری',
    color: '#8b5cf6',
    icon: '⚡',
  },
  {
    route: 'blog',
    title: 'Blog & Updates',
    urduTitle: 'بلاگ و اعلانات',
    descEn: 'Educational articles, tips & board notices',
    descUr: 'تعلیمی مضامین، رہنمائی اور بورڈ اعلانات',
    color: '#0ea5e9',
    icon: '📰',
  },
];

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
  const { questions, papers, studyResources } = useData();
  const { t, isUrdu } = useLanguage();
  const [wordIdx, setWordIdx] = useState(0);
  const [wordVisible, setWordVisible] = useState(true);
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setWordVisible(false);
      setTimeout(() => {
        setWordIdx((prev) => (prev + 1) % ROTATING_WORDS_EN.length);
        setWordVisible(true);
      }, 280);
    }, 2300);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchMcqs(searchInput.trim());
  };

  const rotatingWord = isUrdu ? ROTATING_WORDS_UR[wordIdx] : ROTATING_WORDS_EN[wordIdx];
  const featuredResources = studyResources.slice(0, 3);

  return (
    <div>
      {/* 1. Modern Educational Hero */}
      <header className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
        <div className="bl b1" />
        <div className="bl b2" />
        <div className="bl b3" />

        <div className="w-full px-4 sm:px-6 lg:px-10 relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 text-start">
            <div className="a text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--co)]">
              {t(
                'MCQ Practice · Board Exam Assessment · Bilingual English & Urdu · Free Analytics',
                'MCQs پریکٹس · بورڈ امتحانات کی تیاری · انگریزی و اردو · فوری تجزیہ'
              )}
            </div>

            <h1
              className="a font-extrabold leading-[1.08] tracking-tight m-0"
              style={{ fontSize: 'clamp(34px, 5.4vw, 60px)', textWrap: 'balance' }}
            >
              {isUrdu ? (
                <>
                  <span
                    className="grad"
                    style={{
                      opacity: wordVisible ? 1 : 0,
                      transform: wordVisible ? 'none' : 'translateY(12px)',
                    }}
                  >
                    {rotatingWord}
                  </span>{' '}
                  کے امتحانات کی تیاری اب اسمارٹ MCQs کے ساتھ
                </>
              ) : (
                <>
                  Master{' '}
                  <span
                    className="grad"
                    style={{
                      opacity: wordVisible ? 1 : 0,
                      transform: wordVisible ? 'none' : 'translateY(12px)',
                    }}
                  >
                    {rotatingWord}
                  </span>
                  <br />
                  with smart MCQ assessments
                </>
              )}
            </h1>

            <p className="a text-base sm:text-lg text-[var(--mut)] leading-relaxed max-w-[580px] m-0">
              {t(
                'Structured preparation for Pakistani School, College, and Competitive Exam students — practice board-aligned MCQs, attempt timed mock tests, read bilingual chapter notes, and download instant PDF scorecards.',
                'پاکستانی اسکول، کالج اور مسابقتی امتحانات کے طلباء کے لیے منظم تعلیمی پلیٹ فارم — بورڈ نصاب کے مطابق MCQs، ٹائمڈ ماک ٹیسٹ، اردو و انگریزی نوٹس اور فوری PDF رپورٹس حاصل کریں۔'
              )}
            </p>

            {/* Primary Search Bar */}
            <form
              onSubmit={handleSearch}
              className="a flex gap-2 bg-[var(--surface)] p-1.5 rounded-full border border-[var(--ln)] max-w-[540px]"
              style={{ boxShadow: '0 16px 40px -16px rgba(255,106,61,0.45)' }}
            >
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t(
                  'Search MCQs, boards, subjects, or topics...',
                  'MCQs، بورڈ، مضمون یا عنوان تلاش کریں...'
                )}
                className="flex-1 bg-transparent border-0 px-4 text-sm sm:text-base text-[var(--ink)] outline-none min-w-0"
              />
              <button type="submit" className="bb-btn sm">
                {t('Search MCQs', 'تلاش کریں')}
              </button>
            </form>

            {/* Primary Action CTAs + Board Quick Start */}
            <div className="a flex flex-wrap items-center gap-2.5 pt-1">
              <button type="button" onClick={() => onNavigate('quiz')} className="bb-btn sm">
                <Sparkles className="w-4 h-4" />
                <span>{t('Start Online Quiz', 'آن لائن کوئز شروع کریں')}</span>
              </button>
              <button type="button" onClick={() => onNavigate('classes')} className="bb-btn te sm">
                <GraduationCap className="w-4 h-4" />
                <span>{t('Browse Classes', 'جماعتیں دیکھیں')}</span>
              </button>
              <button type="button" onClick={() => onNavigate('papers')} className="bb-btn gh sm">
                <FileText className="w-4 h-4" />
                <span>{t('Past Papers', 'پرانے پرچے')}</span>
              </button>
            </div>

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
                  className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-[var(--surface)] text-[var(--ink)] border border-[var(--ln)] hover:bg-[var(--te)] hover:text-white hover:border-[var(--te)] hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  {b.shortName}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Assessment Preview Stage */}
          <div className="lg:col-span-5 relative h-[350px] hidden sm:block">
            <div className="fc absolute w-[295px] start-0 top-6 z-10 text-start">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--co)] mb-1">
                {t('Live Assessment Preview', 'لائیو ٹیسٹ نمونہ')}
              </div>
              <h3 className="text-sm font-extrabold mb-2.5 text-[var(--ink)] m-0">
                {t(
                  'Which quantities are conserved in elastic collisions?',
                  'لچکدار تصادم (Elastic Collision) میں کون سی مقداریں محفوظ رہتی ہیں؟'
                )}
              </h3>
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-2">
                <span className="w-4 h-4 rounded bg-emerald-600 text-white grid place-items-center text-[10px] shrink-0">
                  ✓
                </span>
                <span>{t('Total linear momentum', 'کل لینیئر مومنٹم')}</span>
              </div>
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[var(--surface-soft)] text-[var(--mut)] text-xs font-semibold mb-2">
                <span className="w-4 h-4 rounded border border-[var(--ln)] shrink-0" />
                <span>{t('Individual velocity only', 'صرف انفرادی رفتار')}</span>
              </div>
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                <span className="w-4 h-4 rounded bg-emerald-600 text-white grid place-items-center text-[10px] shrink-0">
                  ✓
                </span>
                <span>{t('Total kinetic energy', 'کل حرکی توانائی')}</span>
              </div>
            </div>

            <div className="fc f2 absolute w-[180px] end-0 top-0 text-start">
              <div className="text-4xl font-extrabold leading-none">
                <AnimatedCounter target={questions.length} />+
              </div>
              <div className="font-bold text-sm mt-1.5 opacity-95">
                {t('Verified MCQs Ready', 'تصدیق شدہ MCQs')}
              </div>
            </div>

            <div className="fc f3 absolute w-[205px] end-2 bottom-4 text-start">
              <div className="text-3xl font-extrabold leading-none tabular-nums">2 Modes</div>
              <div className="font-bold text-sm mt-1.5">
                {t('Practice & Timed Mock + PDF', 'پریکٹس اور ماک ٹیسٹ + PDF')}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2. School, College & Competitive Entry Points */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-6">
        <SectionHeader
          eyebrow={t('Choose Your Academic Track', 'اپنا تعلیمی شعبہ منتخب کریں')}
          eyebrowColor="var(--co)"
          title={t(
            'School, College & Competitive Entry Points',
            'اسکول، کالج اور مسابقتی امتحانات کے راستے'
          )}
          subtitle={t(
            'Jump directly into your study level with board-matched MCQs, chapter guides, and timed practice.',
            'اپنی جماعت یا امتحان کے مطابق MCQs، نوٹس اور ٹائمڈ پریکٹس تک فوری رسائی حاصل کریں۔'
          )}
          actionLabel={t('View All Classes →', 'تمام کلاسز دیکھیں')}
          onAction={() => onNavigate('classes')}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* School Level */}
          <div className="bb-card a flex flex-col justify-between gap-4 text-start" style={{ '--c': '#ff6a3d' } as React.CSSProperties}>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div
                  className="w-11 h-11 rounded-2xl grid place-items-center text-[var(--co)]"
                  style={{ backgroundColor: 'rgba(255, 106, 61, 0.16)' }}
                >
                  <School className="w-5 h-5" />
                </div>
                <span className="text-xs font-extrabold text-[var(--co)]">
                  {t('Matric · Grade 9–10 · O-Level', 'میٹرک · نہم و دہم · او لیول')}
                </span>
              </div>
              <h3 className="text-xl font-extrabold m-0">
                {t('School Exam Preparation', 'اسکول امتحانات کی تیاری')}
              </h3>
              <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
                {t(
                  'Complete syllabus practice for Sindh, Federal (FBISE), Punjab, AKU-EB Matric and Cambridge O-Level students with bilingual explanations.',
                  'سندھ، فیڈرل، پنجاب، آغا خان بورڈ (نہم و دہم) اور کیمبرج او لیول کے طلباء کے لیے مکمل نصاب اور اردو/انگریزی وضاحت۔'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--ln)]">
              <button type="button" onClick={() => onNavigate('classes')} className="bb-btn sm">
                {t('Class 9 & 10', 'نہم و دہم کلاسز')}
              </button>
              <button
                type="button"
                onClick={() => onSearchMcqs('', '', 'Grade 9')}
                className="bb-btn gh sm"
              >
                {t('School MCQs', 'اسکول MCQs')}
              </button>
            </div>
          </div>

          {/* College Level */}
          <div className="bb-card a flex flex-col justify-between gap-4 text-start" style={{ '--c': '#0fb5a8' } as React.CSSProperties}>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div
                  className="w-11 h-11 rounded-2xl grid place-items-center text-[var(--te)]"
                  style={{ backgroundColor: 'rgba(15, 181, 168, 0.16)' }}
                >
                  <GraduationCap className="w-5 h-5" />
                </div>
                <span className="text-xs font-extrabold text-[var(--te)]">
                  {t('FSc / ICS · Grade 11–12 · A-Level', 'ایف ایس سی · گیارہویں و بارہویں · اے لیول')}
                </span>
              </div>
              <h3 className="text-xl font-extrabold m-0">
                {t('College & Higher Secondary', 'کالج اور انٹرمیڈیٹ تیاری')}
              </h3>
              <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
                {t(
                  'Pre-Medical, Pre-Engineering, ICS, ICom, and Cambridge AS/A2 chapter breakdowns, formula sheets, and downloadable board past papers.',
                  'پری میڈیکل، پری انجینئرنگ، آئی سی ایس، آئی کام اور اے لیول کے ابواب، فارمولا شیٹس اور بورڈ کے پرانے پرچے۔'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--ln)]">
              <button type="button" onClick={() => onNavigate('boards')} className="bb-btn te sm">
                {t('Boards & FSc', 'بورڈز اور انٹر')}
              </button>
              <button type="button" onClick={() => onNavigate('papers')} className="bb-btn gh sm">
                {t('Class Papers PDF', 'کلاس پیپرز PDF')}
              </button>
            </div>
          </div>

          {/* Competitive Level */}
          <div className="bb-card a flex flex-col justify-between gap-4 text-start" style={{ '--c': '#8b5cf6' } as React.CSSProperties}>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div
                  className="w-11 h-11 rounded-2xl grid place-items-center text-purple-500"
                  style={{ backgroundColor: 'rgba(139, 92, 246, 0.16)' }}
                >
                  <Trophy className="w-5 h-5" />
                </div>
                <span className="text-xs font-extrabold text-purple-500">
                  {t('CSS MPT · FPSC · PPSC · NTS · NCCIA', 'CSS · FPSC · PPSC · NTS · NCCIA')}
                </span>
              </div>
              <h3 className="text-xl font-extrabold m-0">
                {t('Competitive Examinations', 'مسابقتی و ملازمتی امتحانات')}
              </h3>
              <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
                {t(
                  'Targeted MCQ preparation and timed mock simulations for CSS MPT, FPSC, PPSC, NTS NAT/GAT, and FIA/NCCIA Cyber Crime assessments.',
                  'CSS MPT، FPSC، PPSC، NTS اور FIA/NCCIA سائبر ونگ امتحانات کے لیے مخصوص MCQs اور ٹائمڈ ماک ٹیسٹ۔'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--ln)]">
              <button type="button" onClick={() => onNavigate('css-prep')} className="bb-btn sm" style={{ background: '#7c3aed', boxShadow: '0 10px 22px -10px #7c3aed' }}>
                {t('CSS & FPSC Hub', 'CSS و FPSC ہب')}
              </button>
              <button type="button" onClick={() => onNavigate('nccia-prep')} className="bb-btn gh sm">
                {t('NCCIA Prep', 'NCCIA تیاری')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Daily Challenge Banner + Featured Online Tests */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-6 space-y-6">
        <div
          className="a rounded-[28px] p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-5 relative overflow-hidden"
          style={{
            background: 'linear-gradient(120deg, var(--co), #ff8a3d 45%, var(--pk))',
          }}
        >
          <div className="relative z-10 text-start space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-white/90">
              <Flame className="w-4 h-4" />
              <span>{t('Daily Streak & Points', 'روزانہ پریکٹس اسٹرک')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold m-0">
              {t('Daily Challenge & Streak Builder', 'روزانہ چیلنج اور اسٹرک بلڈر')}
            </h2>
            <p className="text-white/90 text-sm sm:text-base m-0 max-w-2xl">
              {t(
                'Answer today’s curated 5-question sprint, earn points, unlock badges, and climb the student leaderboard.',
                'آج کے منتخب 5 سوالات حل کریں، پوائنٹس حاصل کریں، بیجز ان لاک کریں اور لیڈربورڈ پر آگے بڑھیں۔'
              )}
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('daily-challenge')}
              className="px-5 py-2.5 rounded-full bg-white text-[var(--co)] font-extrabold text-sm hover:scale-105 transition-transform cursor-pointer border-0"
            >
              {t('Start Daily Challenge →', 'ڈیلی چیلنج شروع کریں')}
            </button>
            <button
              type="button"
              onClick={() =>
                onStartQuiz({ count: 10, mode: 'practice', title: 'Daily 10 Mixed Practice' })
              }
              className="px-5 py-2.5 rounded-full bg-white/15 text-white font-bold text-sm hover:bg-white/25 transition cursor-pointer border border-white/30"
            >
              {t('10-MCQ Quick Practice', '10 سوالات کا کوئز')}
            </button>
          </div>
        </div>

        {/* Featured Online Tests */}
        <SectionHeader
          eyebrow={t('Assessment Modes', 'امتحانی طریقے')}
          eyebrowColor="var(--te)"
          title={t('Featured Online Tests & Mock Exams', 'نمایاں آن لائن ٹیسٹ اور ماک امتحانات')}
          subtitle={t(
            'Switch smoothly between step-by-step Practice Mode and strict countdown Mock Test Mode.',
            'اپنی سہولت کے مطابق فوری وضاحت والا پریکٹس موڈ یا حقیقی وقت پر مبنی ماک ٹیسٹ منتخب کریں۔'
          )}
          actionLabel={t('Open Test Center →', 'ٹیسٹ سینٹر کھولیں')}
          onAction={() => onNavigate('quiz')}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bb-card a flex flex-col justify-between gap-4 text-start" style={{ '--c': '#0fb5a8' } as React.CSSProperties}>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--te)]">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t('Instant Explanations', 'فوری جواب و وضاحت')}</span>
              </div>
              <h3 className="text-lg font-extrabold m-0">
                {t('Subject Practice Quiz', 'مضمون کے لحاظ سے پریکٹس کوئز')}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--mut)] m-0 leading-relaxed">
                {t(
                  'Pick any subject, verify answers right away, read detailed solutions, and bookmark tricky questions.',
                  'کسی بھی مضمون کا انتخاب کریں، ہر سوال کے بعد درست جواب دیکھیں اور مشکل سوالات بُک مارک کریں۔'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="bb-btn te sm w-full"
            >
              {t('Launch Practice Mode', 'پریکٹس موڈ شروع کریں')}
            </button>
          </div>

          <div className="bb-card a flex flex-col justify-between gap-4 text-start" style={{ '--c': '#ff6a3d' } as React.CSSProperties}>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--co)]">
                <Clock className="w-4 h-4" />
                <span>{t('Countdown Timer · Auto Score', 'وقت کی پابندی · خودکار نتیجہ')}</span>
              </div>
              <h3 className="text-lg font-extrabold m-0">
                {t('Timed Mock Test Simulator', 'ٹائمڈ ماک ٹیسٹ سمیولیٹر')}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--mut)] m-0 leading-relaxed">
                {t(
                  'Simulate real board and FPSC exam pressure with timed questions, instant grading, and downloadable PDF scorecards.',
                  'حقیقی بورڈ اور مسابقتی امتحان کے ماحول میں ٹیسٹ دیں اور نتیجہ PDF کی صورت میں ڈاؤن لوڈ کریں۔'
                )}
              </p>
            </div>
            <button type="button" onClick={() => onNavigate('mock')} className="bb-btn sm w-full">
              {t('Open Mock Exams', 'ماک امتحانات دیکھیں')}
            </button>
          </div>

          <div className="bb-card a flex flex-col justify-between gap-4 text-start" style={{ '--c': '#3b82f6' } as React.CSSProperties}>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--sk)]">
                <ClipboardCheck className="w-4 h-4" />
                <span>{t('Searchable Question Bank', 'تلاش کے قابل سوالات بینک')}</span>
              </div>
              <h3 className="text-lg font-extrabold m-0">
                {t('MCQs Bank by Filter', 'فلٹر کے ساتھ MCQs بینک')}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--mut)] m-0 leading-relaxed">
                {t(
                  'Filter questions by subject, difficulty level, English/Urdu language, and sort order before testing.',
                  'مضمون، دشواری کی سطح اور انگریزی/اردو زبان کے مطابق MCQs تلاش کریں اور پڑھیں۔'
                )}
              </p>
            </div>
            <button type="button" onClick={() => onNavigate('mcqs')} className="bb-btn gh sm w-full">
              {t('Browse MCQ Bank', 'MCQs بینک کھولیں')}
            </button>
          </div>
        </div>
      </section>

      {/* 4. Featured Subjects */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-8">
        <SectionHeader
          eyebrow={t('Curriculum Coverage', 'مضامین کا نصاب')}
          eyebrowColor="var(--sk)"
          title={t('Featured Subjects & Quick Practice', 'اہم مضامین اور فوری پریکٹس')}
          subtitle={t(
            'Pick any subject to start a timed 10-question session or explore chapter outlines.',
            'کسی بھی مضمون پر کلک کر کے فوری 10 سوالات حل کریں یا ابواب کی فہرست دیکھیں۔'
          )}
          actionLabel={t('All 14 Subjects & Chapters →', 'تمام 14 مضامین دیکھیں')}
          onAction={() => onNavigate('subjects')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {SUBJECTS.slice(0, 8).map((sub) => {
            const count = questions.filter((q) => q.subject === sub.name).length;
            const label = isUrdu ? SUBJECT_URDU_LABELS[sub.name] || sub.name : sub.name;
            return (
              <button
                key={sub.name}
                type="button"
                onClick={() =>
                  onStartQuiz({
                    subject: sub.name,
                    count: 10,
                    mode: 'practice',
                    title: `${sub.name} Practice`,
                  })
                }
                className="bb-card interactive a text-start flex flex-col justify-between"
                style={{ '--c': sub.color } as React.CSSProperties}
              >
                <div>
                  <div
                    className="w-11 h-11 rounded-2xl grid place-items-center text-2xl mb-3"
                    style={{ backgroundColor: `${sub.color}20` }}
                  >
                    {sub.icon}
                  </div>
                  <h3 className="text-lg font-extrabold mb-0.5">{label}</h3>
                  <p className="text-xs sm:text-sm text-[var(--mut)] tabular-nums m-0">
                    {count} {t('MCQs available', 'سوالات موجود ہیں')}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 mt-3 text-xs sm:text-sm font-bold" style={{ color: sub.color }}>
                  <span>{t('Practise Subject', 'پریکٹس شروع کریں')}</span>
                  <ArrowRight className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Featured Learning Resources & Past Papers */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-6">
        <SectionHeader
          eyebrow={t('Notes · Formula Sheets · Past Papers', 'نوٹس · فارمولا شیٹس · پرانے پرچے')}
          eyebrowColor="var(--ok)"
          title={t('Featured Learning Resources', 'منتخب اسٹڈی نوٹس اور تعلیمی مواد')}
          subtitle={t(
            'Concise English, Urdu, and bilingual chapter summaries curated for board and competitive revision.',
            'بورڈ اور مسابقتی امتحانات کی دہرائی کے لیے انگریزی، اردو اور دو لسانی خلاصہ جات۔'
          )}
          actionLabel={t('All Study Resources →', 'تمام اسٹڈی نوٹس دیکھیں')}
          onAction={() => onNavigate('study-resources')}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featuredResources.map((res) => (
            <div
              key={res.id}
              className="bb-card a flex flex-col justify-between gap-3 text-start"
              style={{ '--c': '#16a34a' } as React.CSSProperties}
            >
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[var(--ok)]">
                  {res.resourceType} · {res.language} · {res.grade}
                </div>
                <h3 className="text-base sm:text-lg font-extrabold m-0 leading-snug">{res.title}</h3>
                <div className="text-xs font-semibold text-[var(--mut)]">
                  {res.board} · {res.subject}
                </div>
                <p className="text-xs text-[var(--mut)] line-clamp-3 m-0 leading-relaxed">
                  {res.content}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('study-resources')}
                className="bb-btn gh sm w-full"
              >
                <BookOpen className="w-4 h-4" />
                <span>{t('Read Study Guide', 'مکمل گائیڈ پڑھیں')}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Exam Boards & Syllabi Section */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-8">
        <SectionHeader
          eyebrow={t('Pakistan & Cambridge Tracks', 'پاکستانی اور کیمبرج بورڈز')}
          eyebrowColor="var(--co)"
          title={t('Exam Boards & Syllabi', 'تعلیمی بورڈز اور امتحانی نصاب')}
          subtitle={t(
            'Dedicated MCQ banks and downloadable past papers for Sindh, Federal, Punjab, Cambridge & AKU-EB boards.',
            'سندھ، فیڈرل، پنجاب، کیمبرج او/اے لیول اور آغا خان بورڈ کے MCQs اور پرانے پرچے۔'
          )}
          actionLabel={t('Browse Class Papers →', 'کلاس پیپرز دیکھیں')}
          onAction={() => onNavigate('papers')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BOARDS.map((board) => {
            const qCount = questions.filter((q) => q.board === board.name).length;
            const pCount = papers.filter((p) => p.board === board.name).length;
            return (
              <button
                key={board.name}
                type="button"
                onClick={() => onSearchMcqs('', board.name)}
                className="bb-card interactive a text-start"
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
                  {qCount} {t('MCQs', 'سوالات')} · {pCount} {t('Papers', 'پرچے')}
                </div>
                <span className="inline-flex items-center gap-1 mt-3 text-sm font-bold" style={{ color: board.color }}>
                  <span>{t(`Explore ${board.shortName}`, `${board.shortName} دیکھیں`)}</span>
                  <ArrowRight className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 7. Complete Learning Pathways Directory */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-6">
        <SectionHeader
          eyebrow={t('Full Platform Directory', 'پلیٹ فارم کے تمام سیکشنز')}
          eyebrowColor="var(--te)"
          title={t('Learning Pathways', 'تعلیمی سیکشنز اور راستے')}
          subtitle={t(
            'Jump straight to Class-wise prep, Board syllabi, Chapter Notes, Daily Challenge, or Student Rankings.',
            'جماعتوں، بورڈز، مضامین، اسٹڈی نوٹس، ڈیلی چیلنج یا لیڈربورڈ تک براہِ راست رسائی حاصل کریں۔'
          )}
          actionLabel={t('Student Account & Bookmarks →', 'اسٹوڈنٹ اکاؤنٹ اور بُک مارکس')}
          onAction={() => onNavigate('dashboard')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LEARNING_PATHWAYS.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigate(item.route)}
              className="bb-card interactive a text-start"
              style={{ '--c': item.color } as React.CSSProperties}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-2xl">{item.icon}</span>
                <span className="text-xs font-extrabold inline-flex items-center gap-1" style={{ color: item.color }}>
                  <span>{t('Open', 'کھولیں')}</span>
                  <ArrowRight className={`w-3 h-3 ${isUrdu ? 'rotate-180' : ''}`} />
                </span>
              </div>
              <h3 className="text-lg font-extrabold m-0">
                {isUrdu ? item.urduTitle : item.title}
              </h3>
              <p className="text-xs text-[var(--mut)] mt-1 mb-0 leading-relaxed">
                {isUrdu ? item.descUr : item.descEn}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 8. Live Platform Metric Strip */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-8">
        <MetricStrip
          items={[
            {
              value: <AnimatedCounter target={questions.length} />,
              label: t('Total MCQs', 'کل MCQs'),
              background: 'var(--co)',
              solid: true,
            },
            {
              value: <AnimatedCounter target={BOARDS.length} />,
              label: t('Exam Boards & Tracks', 'تعلیمی بورڈز'),
              background: 'var(--te)',
              solid: true,
            },
            {
              value: <AnimatedCounter target={papers.length + studyResources.length} />,
              label: t('Papers & Study Guides', 'پرچے اور اسٹڈی نوٹس'),
              background: 'var(--sk)',
              solid: true,
            },
            {
              value: '100%',
              label: t('Auto Analytics & PDF', 'خودکار تجزیہ و PDF'),
              background: 'var(--pk)',
              solid: true,
            },
          ]}
        />
      </section>
    </div>
  );
};
