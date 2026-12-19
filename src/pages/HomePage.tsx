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
  HelpCircle,
  School,
  Sparkles,
  Stethoscope,
  Trophy,
} from 'lucide-react';
import { AdSenseBanner } from '../components/AdSenseBanner';
import { MetricStrip, SectionHeader } from '../components/ui/PlatformUI';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { getBoardPath, getSubjectPath, PRIORITY_CLUSTER_LINKS } from '../data/seoCatalog';
import { BOARDS, SUBJECTS } from '../data/syllabusData';
import {
  trBoard,
  trBoardSub,
  trGrade,
  trQuestionLang,
  trResourceType,
  trSubject,
} from '../lib/i18n';
import { toHref } from '../lib/router';
import type { PageRoute } from '../types';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenPath?: (path: string) => void;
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

const ROTATING_WORDS_EN = ['Sindh Board', 'Federal Board', 'Punjab Board', 'O & A Level', 'AKU-EB', 'CSS & MDCAT'];
const ROTATING_WORDS_UR = ['سندھ بورڈ', 'فیڈرل بورڈ', 'پنجاب بورڈ', 'او اور اے لیول', 'آغا خان بورڈ', 'CSS و MDCAT'];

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

const COMPETITIVE_TRACKS: Array<{
  title: string;
  urduTitle: string;
  path: string;
  badge: string;
  descEn: string;
  descUr: string;
  color: string;
  quizConfig: { board?: string; subject?: string; grade?: string; count: number; title: string };
}> = [
  {
    title: 'CSS MPT & PMS Screening',
    urduTitle: 'CSS MPT اور PMS اسکریننگ',
    path: '/competitive-exams/css/',
    badge: 'FPSC · 200-Mark Blueprint',
    descEn: 'Prepare English, General Knowledge, Everyday Science, Pakistan Affairs, Islamiat & Urdu Qawaid.',
    descUr: 'انگریزی، عمومی معلومات، روزمرہ سائنس، مطالعہ پاکستان، اسلامیات اور اردو کی تیاری۔',
    color: '#7c3aed',
    quizConfig: { board: 'Competitive Exams', count: 15, title: 'CSS MPT Practice Quiz' },
  },
  {
    title: 'FPSC, PPSC & SPSC One-Paper',
    urduTitle: 'FPSC، PPSC اور SPSC ون پیپر',
    path: '/competitive-exams/fpsc/',
    badge: 'BS-16 / BS-17 Recruitment',
    descEn: 'Federal and provincial one-paper public service screening practice with answer explanations.',
    descUr: 'وفاقی و صوبائی پبلک سروس کمیشن کے ون پیپر ٹیسٹ پریکٹس اور وضاحتیں۔',
    color: '#0fb5a8',
    quizConfig: { board: 'Competitive Exams', count: 15, title: 'FPSC / PPSC One-Paper Quiz' },
  },
  {
    title: 'NTS NAT & GAT Aptitude',
    urduTitle: 'NTS NAT اور GAT تیاری',
    path: '/competitive-exams/nts/',
    badge: 'Verbal · Quantitative · Subject',
    descEn: 'Timed practice for Verbal Reasoning, Quantitative Math, Analytical Logic, and Subject sections.',
    descUr: 'وربل ریزننگ، کوانٹیٹیو ریاضی، منطقی استدلال اور سبجیکٹ پورشن کی مشق۔',
    color: '#d97706',
    quizConfig: { subject: 'English', count: 10, title: 'NTS NAT / GAT Verbal & Aptitude' },
  },
  {
    title: 'MDCAT Practice Tests',
    urduTitle: 'MDCAT میڈیکل انٹری ٹیسٹ',
    path: '/competitive-exams/mdcat/',
    badge: 'Biology · Chemistry · Physics',
    descEn: 'FSc Pre-Medical & AKU-EB conceptual MCQs across Biology, Chemistry, Physics, and English.',
    descUr: 'ایف ایس سی پری میڈیکل کے مطابق حیاتیات، کیمیا، طبیعیات اور انگریزی MCQs۔',
    color: '#e11d48',
    quizConfig: { subject: 'Biology', count: 15, title: 'MDCAT Biology & Pre-Medical Practice' },
  },
];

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
    descEn: 'Bilingual notes, formula sheets & solved questions',
    descUr: 'انگریزی و اردو نوٹس، فارمولا شیٹس اور حل شدہ سوالات',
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
    descEn: 'CSS MPT, FPSC, NTS, MDCAT & FIA/NCCIA hubs',
    descUr: 'CSS، FPSC، NTS، MDCAT اور FIA/NCCIA تیاری',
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

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenPath,
  onStartQuiz,
  onSearchMcqs,
}) => {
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

  const openHref = (e: React.MouseEvent, path: string) => {
    if (onOpenPath) {
      e.preventDefault();
      onOpenPath(path);
    }
  };

  const rotatingWord = isUrdu ? ROTATING_WORDS_UR[wordIdx] : ROTATING_WORDS_EN[wordIdx];
  const featuredResources = studyResources.slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <header className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
        <div className="bl b1" />
        <div className="bl b2" />
        <div className="bl b3" />

        <div className="w-full px-4 sm:px-6 lg:px-10 relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 text-start">
            <div className="a flex flex-wrap items-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--co)]">
              <span>
                {t(
                  'Bilingual English & Urdu · Free Practice',
                  'انگریزی و اردو · مفت تعلیمی مشق'
                )}
              </span>
              <span>·</span>
              <span
                className="grad inline-block transition-all duration-300"
                style={{
                  opacity: wordVisible ? 1 : 0,
                  transform: wordVisible ? 'none' : 'translateY(4px)',
                }}
              >
                {rotatingWord}
              </span>
            </div>

            <h1
              className="a font-extrabold leading-[1.1] tracking-tight m-0"
              style={{ fontSize: 'clamp(32px, 4.8vw, 56px)', textWrap: 'balance' }}
            >
              {t(
                'Online MCQ Practice & Examination Preparation in Pakistan',
                'پاکستان میں آن لائن MCQs پریکٹس اور امتحانی تیاری'
              )}
            </h1>

            <p className="a text-base sm:text-lg text-[var(--mut)] leading-relaxed max-w-[620px] m-0">
              {t(
                'BrainBuzz Pakistan offers free online MCQ tests for Matric, Intermediate, CSS, NTS and MDCAT, with instant results in English and Urdu. Practise available MCQs by subject and board, browse sample model paper guides, and take timed mock quizzes.',
                'BrainBuzz Pakistan میٹرک، انٹرمیڈیٹ، CSS، NTS اور MDCAT کے لیے انگریزی اور اردو میں فوری نتائج کے ساتھ مفت آن لائن MCQs ٹیسٹ فراہم کرتا ہے۔ طلباء دستیاب معروضی سوالات، ماڈل پرچہ گائیڈز اور ٹائمڈ ماک کوئز کی مشق کر سکتے ہیں۔'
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

            {/* Primary Action CTAs */}
            <div className="a flex flex-wrap items-center gap-2.5 pt-1">
              <button type="button" onClick={() => onNavigate('quiz')} className="bb-btn sm">
                <Sparkles className="w-4 h-4" />
                <span>{t('Start Online Quiz', 'آن لائن کوئز شروع کریں')}</span>
              </button>
              <a
                href={toHref('/classes/')}
                onClick={(e) => openHref(e, '/classes/')}
                className="bb-btn te sm no-underline"
              >
                <GraduationCap className="w-4 h-4" />
                <span>{t('Browse Classes', 'جماعتیں دیکھیں')}</span>
              </a>
              <a
                href={toHref('/study-resources/past-papers/')}
                onClick={(e) => openHref(e, '/study-resources/past-papers/')}
                className="bb-btn gh sm no-underline"
              >
                <FileText className="w-4 h-4" />
                <span>{t('Past Papers', 'پرانے پرچے')}</span>
              </a>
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
                {t('Practice MCQs Available', 'دستیاب پریکٹس MCQs')}
              </div>
            </div>

            <div className="fc f3 absolute w-[205px] end-2 bottom-4 text-start">
              <div className="text-3xl font-extrabold leading-none tabular-nums">
                {t('2 Modes', '2 طریقے')}
              </div>
              <div className="font-bold text-sm mt-1.5">
                {t('Practice & Timed Mock + PDF', 'پریکٹس اور ماک ٹیسٹ + PDF')}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Supporting H2 #1: Prepare for Matric & Intermediate Examinations */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-6">
        <SectionHeader
          eyebrow={t('School & College Classes', 'اسکول و کالج کی جماعتیں')}
          eyebrowColor="var(--co)"
          title={t(
            'Prepare for Matric & Intermediate Examinations',
            'میٹرک اور انٹرمیڈیٹ امتحانات کی تیاری کریں'
          )}
          subtitle={t(
            'Jump directly into Class 9, Class 10, First Year, Second Year, or Cambridge O & A Level study hubs organised by syllabus. Each class page brings together chapter-wise MCQs, solved past papers, and bilingual study guides for focused revision.',
            'جماعت نہم، دہم، فرسٹ ایئر، سیکنڈ ایئر اور کیمبرج او/اے لیول کے ابواب، MCQs اور پرانے پرچوں تک فوری رسائی حاصل کریں۔ ہر جماعت کا صفحہ منظم نصابی تیاری فراہم کرتا ہے۔'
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
                  {t('Matric · Class 9–10 · O-Level', 'میٹرک · نہم و دہم · او لیول')}
                </span>
              </div>
              <h3 className="text-xl font-extrabold m-0">
                {t('Matriculation (Class 9 & 10)', 'میٹرک امتحانات (نہم و دہم)')}
              </h3>
              <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
                {t(
                  'Syllabus-oriented practice for Sindh, Federal (FBISE), Punjab, AKU-EB Matric and Cambridge O-Level students with bilingual explanations.',
                  'سندھ، فیڈرل، پنجاب، آغا خان بورڈ (نہم و دہم) اور کیمبرج او لیول کے طلباء کے لیے نصاب کے مطابق مشق اور اردو/انگریزی وضاحت۔'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--ln)]">
              <a
                href={toHref('/classes/class-9/')}
                onClick={(e) => openHref(e, '/classes/class-9/')}
                className="bb-btn sm no-underline"
              >
                {t('Class 9 MCQs', 'جماعت نہم')}
              </a>
              <a
                href={toHref('/classes/class-10/')}
                onClick={(e) => openHref(e, '/classes/class-10/')}
                className="bb-btn gh sm no-underline"
              >
                {t('Class 10 MCQs', 'جماعت دہم')}
              </a>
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
                  {t('FSc / ICS · Class 11–12 · A-Level', 'ایف ایس سی · گیارہویں و بارہویں · اے لیول')}
                </span>
              </div>
              <h3 className="text-xl font-extrabold m-0">
                {t('Intermediate (First & Second Year)', 'انٹرمیڈیٹ (فرسٹ اور سیکنڈ ایئر)')}
              </h3>
              <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
                {t(
                  'Pre-Medical, Pre-Engineering, ICS, ICom, and Cambridge AS/A2 topic guides, formula sheets, and sample board paper guides (PDF export).',
                  'پری میڈیکل، پری انجینئرنگ، آئی سی ایس، آئی کام اور اے لیول کے موضوعات، فارمولا شیٹس اور ماڈل پرچہ گائیڈز۔'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--ln)]">
              <a
                href={toHref('/classes/first-year/')}
                onClick={(e) => openHref(e, '/classes/first-year/')}
                className="bb-btn te sm no-underline"
              >
                {t('First Year (11th)', 'فرسٹ ایئر')}
              </a>
              <a
                href={toHref('/classes/second-year/')}
                onClick={(e) => openHref(e, '/classes/second-year/')}
                className="bb-btn gh sm no-underline"
              >
                {t('Second Year (12th)', 'سیکنڈ ایئر')}
              </a>
            </div>
          </div>

          {/* Cambridge & Foundation Card */}
          <div className="bb-card a flex flex-col justify-between gap-4 text-start" style={{ '--c': '#3b82f6' } as React.CSSProperties}>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div
                  className="w-11 h-11 rounded-2xl grid place-items-center text-[var(--sk)]"
                  style={{ backgroundColor: 'rgba(59, 130, 246, 0.16)' }}
                >
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="text-xs font-extrabold text-[var(--sk)]">
                  {t('CAIE O-Level · AS · A2 Level', 'کیمبرج او اور اے لیول')}
                </span>
              </div>
              <h3 className="text-xl font-extrabold m-0">
                {t('Cambridge O & A Level Tracks', 'کیمبرج او اور اے لیول تیاری')}
              </h3>
              <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
                {t(
                  'Paper 1 multiple-choice drills across Physics 5054, Chemistry 5070, Biology 5090, Mathematics, Economics & Computer Science.',
                  'فزکس 5054، کیمسٹری 5070، بائیولوجی 5090، ریاضی، معاشیات اور کمپیوٹر سائنس کے پیپر 1 MCQs کی مشق۔'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--ln)]">
              <a
                href={toHref('/classes/o-level/')}
                onClick={(e) => openHref(e, '/classes/o-level/')}
                className="bb-btn gh sm no-underline"
              >
                {t('O-Level', 'او لیول')}
              </a>
              <a
                href={toHref('/classes/as-level/')}
                onClick={(e) => openHref(e, '/classes/as-level/')}
                className="bb-btn gh sm no-underline"
              >
                {t('AS-Level', 'اے ایس لیول')}
              </a>
              <a
                href={toHref('/classes/a2-level/')}
                onClick={(e) => openHref(e, '/classes/a2-level/')}
                className="bb-btn gh sm no-underline"
              >
                {t('A2-Level', 'اے ٹو لیول')}
              </a>
            </div>
          </div>
        </div>

        {/* Priority Topic Clusters Bar */}
        <div className="mt-5 p-4 sm:p-5 rounded-3xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-3 text-start">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
            {t('Popular Exam & Subject Pages (Direct Links)', 'اہم تعلیمی و امتحانی صفحات')}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {PRIORITY_CLUSTER_LINKS.map((item) => (
              <a
                key={item.path}
                href={toHref(item.path)}
                onClick={(e) => openHref(e, item.path)}
                className="p-3 rounded-2xl border border-[var(--ln)] bg-[var(--surface)] hover:border-[var(--co)] no-underline transition-colors text-[var(--ink)]"
              >
                <div className="text-xs sm:text-sm font-extrabold" style={{ color: item.accent }}>
                  {isUrdu ? item.urduLabel : item.label}
                </div>
                <div className="text-[11px] text-[var(--mut)] mt-0.5 line-clamp-1">
                  {isUrdu ? item.urduSublabel : item.sublabel}
                </div>
              </a>
            ))}
          </div>
        </div>

        <AdSenseBanner placement="matric-inter" className="mt-6" />
      </section>

      {/* Supporting H2 #2: Explore Pakistani Education Boards */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-8">
        <SectionHeader
          eyebrow={t('Pakistan & Cambridge Tracks', 'پاکستانی اور کیمبرج بورڈز')}
          eyebrowColor="var(--co)"
          title={t('Explore Pakistani Education Boards', 'پاکستانی تعلیمی بورڈز دریافت کریں')}
          subtitle={t(
            'Select a regional or international board to browse syllabus structures, available MCQ sets, and sample paper guides across Sindh Board, Federal Board (FBISE), Punjab Board, Aga Khan Board (AKU-EB), and Cambridge O & A Level.',
            'سندھ، فیڈرل، پنجاب، آغا خان بورڈ اور کیمبرج او/اے لیول کے نصابی ڈھانچے، دستیاب MCQs اور ماڈل پرچہ گائیڈز دیکھیں۔'
          )}
          actionLabel={t('Browse All Boards →', 'تمام بورڈز دیکھیں')}
          onAction={() => onNavigate('boards')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BOARDS.map((board) => {
            const qCount = questions.filter((q) => q.board === board.name).length;
            const pCount = papers.filter((p) => p.board === board.name).length;
            const boardPath = getBoardPath(board.name);
            return (
              <a
                key={board.name}
                href={toHref(boardPath)}
                onClick={(e) => {
                  if (onOpenPath) {
                    e.preventDefault();
                    onOpenPath(boardPath);
                  } else {
                    e.preventDefault();
                    onSearchMcqs('', board.name);
                  }
                }}
                className="bb-card interactive a text-start no-underline text-[var(--ink)]"
                style={{ '--c': board.color } as React.CSSProperties}
              >
                <div
                  className="w-12 h-12 rounded-2xl grid place-items-center text-2xl mb-3.5"
                  style={{ backgroundColor: `${board.color}20` }}
                >
                  {board.icon}
                </div>
                <h3 className="text-xl font-extrabold mb-1">{trBoard(board.name, isUrdu)}</h3>
                <p className="text-xs text-[var(--mut)] mb-2">
                  {trBoardSub(board.name, board.subtitle, isUrdu)}
                </p>
                <div className="text-xs font-semibold text-[var(--mut)] tabular-nums">
                  {qCount} {t('MCQs', 'سوالات')} · {pCount} {t('Papers', 'پرچے')}
                </div>
                <span className="inline-flex items-center gap-1 mt-3 text-sm font-bold" style={{ color: board.color }}>
                  <span>{t(`Explore ${board.shortName}`, `${board.shortName} دیکھیں`)}</span>
                  <ArrowRight className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
                </span>
              </a>
            );
          })}
        </div>

        <AdSenseBanner placement="education-boards" className="mt-6" />
      </section>

      {/* Supporting H2 #3: Practise Subject-Wise MCQs */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-8">
        <SectionHeader
          eyebrow={t('Curriculum Coverage', 'مضامین کا نصاب')}
          eyebrowColor="var(--sk)"
          title={t('Practise Subject-Wise MCQs', 'مضمون کے لحاظ سے MCQs کی مشق کریں')}
          subtitle={t(
            'Pick Physics, Chemistry, Biology, Mathematics, Computer Science, English, or Urdu to revise core concepts unit by unit. Subject hubs group MCQs by chapter so you can target weak topics before board or entry tests.',
            'طبیعیات، کیمیا، حیاتیات، ریاضی، کمپیوٹر سائنس، انگریزی یا اردو منتخب کر کے ابواب اور کوئز حل کریں۔ ہر مضمون ابواب کے لحاظ سے مرتب کیا گیا ہے۔'
          )}
          actionLabel={t('All 14 Subjects & Chapters →', 'تمام 14 مضامین دیکھیں')}
          onAction={() => onNavigate('subjects')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {SUBJECTS.slice(0, 8).map((sub) => {
            const count = questions.filter((q) => q.subject === sub.name).length;
            const label = isUrdu ? SUBJECT_URDU_LABELS[sub.name] || sub.name : sub.name;
            const subPath = getSubjectPath(sub.name);
            return (
              <a
                key={sub.name}
                href={toHref(subPath)}
                onClick={(e) => {
                  if (onOpenPath) {
                    e.preventDefault();
                    onOpenPath(subPath);
                  } else {
                    e.preventDefault();
                    onStartQuiz({
                      subject: sub.name,
                      count: 10,
                      mode: 'practice',
                      title: `${sub.name} Practice`,
                    });
                  }
                }}
                className="bb-card interactive a text-start flex flex-col justify-between no-underline text-[var(--ink)]"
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
                  <span>{t('Open Subject Hub', 'مضمون صفحہ کھولیں')}</span>
                  <ArrowRight className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
                </span>
              </a>
            );
          })}
        </div>

        <AdSenseBanner placement="subject-mcqs" className="mt-6" />
      </section>

      {/* Supporting H2 #4: Take Online Mock Examinations */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-6 space-y-6">
        <SectionHeader
          eyebrow={t('Assessment Modes', 'امتحانی طریقے')}
          eyebrowColor="var(--te)"
          title={t('Take Online Mock Examinations', 'آن لائن ماک امتحانات اور پریکٹس ٹیسٹ دیں')}
          subtitle={t(
            'Switch smoothly between step-by-step Practice Mode with instant answer feedback and strict countdown Mock Test Mode. Every completed test scores your attempt automatically and exports a clean PDF scorecard for review.',
            'اپنی سہولت کے مطابق فوری وضاحت والا پریکٹس موڈ یا ٹائمڈ ماک ٹیسٹ منتخب کریں۔ ہر مکمل ہونے والے ٹیسٹ کا خودکار تجزیہ اور PDF اسکورکارڈ دستیاب ہے۔'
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
            <a
              href={toHref('/quiz/')}
              onClick={(e) => openHref(e, '/quiz/')}
              className="bb-btn te sm w-full no-underline"
            >
              {t('Launch Practice Mode', 'پریکٹس موڈ شروع کریں')}
            </a>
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
            <a
              href={toHref('/mock/')}
              onClick={(e) => openHref(e, '/mock/')}
              className="bb-btn sm w-full no-underline"
            >
              {t('Open Mock Exams', 'ماک امتحانات دیکھیں')}
            </a>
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
            <a
              href={toHref('/mcqs/')}
              onClick={(e) => openHref(e, '/mcqs/')}
              className="bb-btn gh sm w-full no-underline"
            >
              {t('Browse MCQ Bank', 'MCQs بینک کھولیں')}
            </a>
          </div>
        </div>

        {/* Daily Challenge Banner */}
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
            <h3 className="text-2xl sm:text-3xl font-extrabold m-0">
              {t('Daily Challenge & Streak Builder', 'روزانہ چیلنج اور اسٹرک بلڈر')}
            </h3>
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

        <AdSenseBanner placement="mock-exams" />
      </section>

      {/* Supporting H2 #5: Prepare for CSS, FPSC, NTS & MDCAT */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-8">
        <SectionHeader
          eyebrow={t('Public Service & Entry Tests', 'مسابقتی و انٹری ٹیسٹ')}
          eyebrowColor="#7c3aed"
          title={t(
            'Prepare for CSS, FPSC, NTS & MDCAT',
            'CSS، FPSC، NTS اور MDCAT کی تیاری کریں'
          )}
          subtitle={t(
            'Competitive and university entry-test practice pages with screening outlines, available practice MCQs, and timed quiz sets covering CSS MPT, FPSC, PPSC, SPSC, NTS NAT/GAT, and MDCAT topics.',
            'CSS MPT، FPSC، PPSC، SPSC، NTS اور میڈیکل انٹری ٹیسٹ MDCAT کے لیے نصابی خاکے، دستیاب پریکٹس MCQs اور ٹائمڈ کوئز کے ساتھ تیاری کریں۔'
          )}
          actionLabel={t('Competitive Hub →', 'مسابقتی ہب دیکھیں')}
          onAction={() => (onOpenPath ? onOpenPath('/competitive-exams/') : onNavigate('css-prep'))}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COMPETITIVE_TRACKS.map((track) => (
            <div
              key={track.path}
              className="bb-card a flex flex-col justify-between gap-4 text-start"
              style={{ '--c': track.color } as React.CSSProperties}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: track.color }}>
                    {track.badge}
                  </span>
                  {track.path.includes('mdcat') ? (
                    <Stethoscope className="w-4 h-4 shrink-0" style={{ color: track.color }} />
                  ) : (
                    <Trophy className="w-4 h-4 shrink-0" style={{ color: track.color }} />
                  )}
                </div>
                <h3 className="text-lg font-extrabold m-0">
                  {isUrdu ? track.urduTitle : track.title}
                </h3>
                <p className="text-xs text-[var(--mut)] m-0 leading-relaxed">
                  {isUrdu ? track.descUr : track.descEn}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--ln)]">
                <a
                  href={toHref(track.path)}
                  onClick={(e) => openHref(e, track.path)}
                  className="text-xs font-extrabold no-underline hover:underline"
                  style={{ color: track.color }}
                >
                  {t('Open Prep Hub →', 'مکمل صفحہ کھولیں →')}
                </a>
                <button
                  type="button"
                  onClick={() => onStartQuiz({ ...track.quizConfig, mode: 'practice' })}
                  className="text-xs font-bold text-[var(--mut)] hover:text-[var(--ink)] bg-transparent border-0 cursor-pointer p-0"
                >
                  {t('Quick Quiz', 'فوری کوئز')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Supporting H2 #6: Access Free Study Notes & Past Papers */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-6 space-y-6">
        <SectionHeader
          eyebrow={t('Past Papers · Notes · Solved Questions', 'پرانے پرچے · نوٹس · حل شدہ سوالات')}
          eyebrowColor="var(--ok)"
          title={t(
            'Access Free Study Notes & Past Papers',
            'مفت اسٹڈی نوٹس اور پرانے پرچے حاصل کریں'
          )}
          subtitle={t(
            'Browse sample model and past paper guides with PDF export, read bilingual formula sheets and chapter notes, and review available MCQs with answer explanations.',
            'ماڈل اور پرانے پرچوں کے گائیڈز PDF میں محفوظ کریں، فارمولا شیٹس پڑھیں اور دستیاب سوالات مع وضاحت دیکھیں۔'
          )}
          actionLabel={t('All Study Resources →', 'تمام اسٹڈی نوٹس دیکھیں')}
          onAction={() => onNavigate('study-resources')}
        />

        {/* Dedicated Study Sub-Hub Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href={toHref('/study-resources/past-papers/')}
            onClick={(e) => openHref(e, '/study-resources/past-papers/')}
            className="bb-card interactive a text-start no-underline text-[var(--ink)] flex flex-col justify-between gap-2"
            style={{ '--c': '#ff6a3d' } as React.CSSProperties}
          >
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
                {papers.length} {t('Paper Guides · PDF', 'پرچہ گائیڈز · PDF')}
              </div>
              <h3 className="text-lg font-extrabold m-0">
                {t('Model & Past Paper Guides', 'ماڈل اور پرانے پرچے')}
              </h3>
              <p className="text-xs text-[var(--mut)] m-0 leading-relaxed">
                {t(
                  'View published Sindh, Federal (FBISE), Punjab, CAIE & AKU-EB paper guides online or export as PDF.',
                  'سندھ، فیڈرل، پنجاب اور کیمبرج کے دستیاب پرچہ گائیڈز آن لائن پڑھیں یا PDF محفوظ کریں۔'
                )}
              </p>
            </div>
            <span className="text-xs font-extrabold text-[var(--co)] mt-1">
              {t('Browse Past Papers →', 'پرانے پرچے دیکھیں →')}
            </span>
          </a>

          <a
            href={toHref('/study-resources/notes/')}
            onClick={(e) => openHref(e, '/study-resources/notes/')}
            className="bb-card interactive a text-start no-underline text-[var(--ink)] flex flex-col justify-between gap-2"
            style={{ '--c': '#16a34a' } as React.CSSProperties}
          >
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--ok)]">
                {studyResources.length} {t('Notes & Formula Sheets', 'نوٹس و فارمولا شیٹس')}
              </div>
              <h3 className="text-lg font-extrabold m-0">
                {t('Chapter Notes & Formula Sheets', 'ابواب کے نوٹس اور فارمولا شیٹس')}
              </h3>
              <p className="text-xs text-[var(--mut)] m-0 leading-relaxed">
                {t(
                  'Kinematics graphs, pH/equilibrium notes, cell tables, calculus formulas & Urdu Qawaid.',
                  'فزکس، کیمسٹری، بائیولوجی، ریاضی کی فارمولا شیٹس اور اردو قواعد کے نوٹس۔'
                )}
              </p>
            </div>
            <span className="text-xs font-extrabold text-[var(--ok)] mt-1">
              {t('Read Study Notes →', 'اسٹڈی نوٹس پڑھیں →')}
            </span>
          </a>

          <a
            href={toHref('/study-resources/solved-questions/')}
            onClick={(e) => openHref(e, '/study-resources/solved-questions/')}
            className="bb-card interactive a text-start no-underline text-[var(--ink)] flex flex-col justify-between gap-2"
            style={{ '--c': '#0fb5a8' } as React.CSSProperties}
          >
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
                {questions.length}+ {t('Answer Explanations', 'وضاحتی جوابات')}
              </div>
              <h3 className="text-lg font-extrabold m-0">
                {t('Questions & Explanations', 'سوالات اور وضاحتیں')}
              </h3>
              <p className="text-xs text-[var(--mut)] m-0 leading-relaxed">
                {t(
                  'Step-by-step explanations and syllabus references for published questions across core subjects.',
                  'اہم مضامین کے دستیاب معروضی سوالات اور نصابی وضاحتیں۔'
                )}
              </p>
            </div>
            <span className="text-xs font-extrabold text-[var(--te)] mt-1">
              {t('Explore Solved Questions →', 'حل شدہ سوالات دیکھیں →')}
            </span>
          </a>
        </div>

        {/* Live Featured Study Guides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featuredResources.map((res) => (
            <div
              key={res.id}
              className="bb-card a flex flex-col justify-between gap-3 text-start"
              style={{ '--c': '#16a34a' } as React.CSSProperties}
            >
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[var(--ok)]">
                  {trResourceType(res.resourceType, isUrdu)} · {trQuestionLang(res.language, isUrdu)} ·{' '}
                  {trGrade(res.grade, isUrdu)}
                </div>
                <h3 dir="auto" className="text-base sm:text-lg font-extrabold m-0 leading-snug">
                  {res.title}
                </h3>
                <div className="text-xs font-semibold text-[var(--mut)]">
                  {trBoard(res.board, isUrdu)} · {trSubject(res.subject, isUrdu)}
                </div>
                <p dir="auto" className="text-xs text-[var(--mut)] line-clamp-3 m-0 leading-relaxed">
                  {res.content}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenPath ? onOpenPath('/study-resources/notes/') : onNavigate('study-resources')
                }
                className="bb-btn gh sm w-full"
              >
                <BookOpen className="w-4 h-4" />
                <span>{t('Read Study Guide', 'مکمل گائیڈ پڑھیں')}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Complete Learning Pathways Directory */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-6">
        <SectionHeader
          headingAs="h3"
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
              <h4 className="text-lg font-extrabold m-0">
                {isUrdu ? item.urduTitle : item.title}
              </h4>
              <p className="text-xs text-[var(--mut)] mt-1 mb-0 leading-relaxed">
                {isUrdu ? item.descUr : item.descEn}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Visible Home FAQ Block */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-6">
        <div className="bb-panel a space-y-5 text-start">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
                <HelpCircle className="w-4 h-4" />
                <span>{t('Student Help & Answers', 'طلباء کے عام سوالات')}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight m-0">
                {t('Frequently Asked Questions', 'اکثر پوچھے گئے سوالات')}
              </h2>
            </div>
            <a
              href={toHref('/about/')}
              onClick={(e) => openHref(e, '/about/')}
              className="bb-btn gh sm no-underline"
            >
              {t('About BrainBuzz Pakistan →', 'ہمارے بارے میں مزید پڑھیں →')}
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                q: t(
                  'Which Pakistani boards and classes are covered on BrainBuzz Pakistan?',
                  'BrainBuzz Pakistan پر کون سے پاکستانی بورڈز اور جماعتیں شامل ہیں؟'
                ),
                a: t(
                  'BrainBuzz Pakistan includes academic structures for Class 9, Class 10, First Year (Class 11), and Second Year (Class 12) across Sindh Board (BSEK/BIEK), Federal Board (FBISE), Punjab Board, Aga Khan Board (AKU-EB), and Cambridge O & A Level, with published question sets expanding over time.',
                  'یہاں جماعت نہم، دہم، فرسٹ ایئر اور سیکنڈ ایئر کے لیے سندھ، فیڈرل (FBISE)، پنجاب، آغا خان بورڈ (AKU-EB) اور کیمبرج او/اے لیول کے تعلیمی ڈھانچے شامل ہیں، اور دستیاب سوالات میں وقت کے ساتھ اضافہ کیا جا رہا ہے۔'
                ),
              },
              {
                q: t(
                  'Can I practise CSS, FPSC, NTS and MDCAT MCQs here?',
                  'کیا میں یہاں CSS، FPSC، NTS اور MDCAT کے MCQs کی مشق کر سکتا ہوں؟'
                ),
                a: t(
                  'Yes. Competitive and entry-test pages cover CSS MPT, FPSC, PPSC, SPSC, NTS NAT/GAT, MDCAT, and NCCIA topics using available practice questions, syllabus outlines, and answer explanations.',
                  'جی ہاں۔ CSS MPT، FPSC، PPSC، SPSC، NTS NAT/GAT، MDCAT اور NCCIA کے صفحات پر دستیاب پریکٹس سوالات، نصابی خاکے اور وضاحتی جوابات موجود ہیں۔'
                ),
              },
              {
                q: t(
                  'Are online MCQ tests available in both English and Urdu?',
                  'کیا آن لائن MCQs ٹیسٹ انگریزی اور اردو دونوں زبانوں میں دستیاب ہیں؟'
                ),
                a: t(
                  'Yes. Students can switch the interface between English and Urdu and practise English, Urdu, and bilingual MCQs where available with instant answer checking.',
                  'جی ہاں۔ طلباء کسی بھی وقت انگریزی اور اردو انٹرفیس میں سوئچ کر کے دستیاب سوالات حل کر سکتے ہیں۔'
                ),
              },
              {
                q: t(
                  'Does BrainBuzz Pakistan offer chapter-wise MCQs and past paper guides?',
                  'کیا یہاں ابواب کے لحاظ سے MCQs اور پرچہ گائیڈز موجود ہیں؟'
                ),
                a: t(
                  'Yes. Questions are organised by board, class, and subject where published, alongside sample model & past paper guides (PDF export), study notes, and formula sheets.',
                  'جی ہاں۔ دستیاب سوالات بورڈ، جماعت اور مضمون کے مطابق مرتب ہیں اور ماڈل پرچہ گائیڈز (PDF)، اسٹڈی نوٹس اور فارمولا شیٹس بھی دستیاب ہیں۔'
                ),
              },
              {
                q: t(
                  'How do Practice Mode and Timed Mock Tests work?',
                  'پریکٹس موڈ اور ٹائمڈ ماک ٹیسٹ کس طرح کام کرتے ہیں؟'
                ),
                a: t(
                  'Practice Mode provides instant feedback and explanations after each question, while Timed Mock Tests simulate exam conditions with a countdown timer and downloadable PDF scorecard.',
                  'پریکٹس موڈ میں ہر سوال کے فوراً بعد جواب اور وضاحت ملتی ہے جبکہ ٹائمڈ ماک ٹیسٹ میں وقت کی پابندی اور آخر میں PDF اسکورکارڈ ملتا ہے۔'
                ),
              },
              {
                q: t(
                  'Is BrainBuzz Pakistan free to use, and are paid class packages available?',
                  'کیا BrainBuzz Pakistan مفت ہے یا پیڈ کلاس پیکجز بھی دستیاب ہیں؟'
                ),
                a: t(
                  'BrainBuzz Pakistan offers free access to online MCQ practice, quizzes, and study guides, while extended class packages are available for PKR 299 per selected class for one examination season.',
                  'پلیٹ فارم پر مفت آن لائن پریکٹس، کوئز اور اسٹڈی نوٹس دستیاب ہیں جبکہ منتخب جماعت کے لیے توسیعی رسائی 299 روپے فی امتحانی سیزن میں دستیاب ہے۔'
                ),
              },
            ].map((faq) => (
              <div
                key={faq.q}
                className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-1.5"
              >
                <h3 className="text-sm sm:text-base font-extrabold text-[var(--ink)] m-0">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] m-0 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Platform Metric Strip */}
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
