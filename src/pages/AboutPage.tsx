import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  FileText,
  GraduationCap,
  Languages,
  ShieldCheck,
} from 'lucide-react';
import { MetricStrip, PageBanner } from '../components/ui/PlatformUI';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { BOARDS, SUBJECTS } from '../data/syllabusData';
import { assetUrl } from '../lib/router';
import type { PageRoute } from '../types';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { questions, papers, studyResources } = useData();
  const { t } = useLanguage();
  const [archImageFailed, setArchImageFailed] = useState(false);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-8 text-start">
      {/* Hero Banner */}
      <PageBanner
        eyebrow={t('About BrainBuzzPakistan', 'BrainBuzzPakistan کا تعارف')}
        eyebrowColor="var(--co)"
        title={t(
          "Built for Pakistan's School, College & Competitive Exam Learners",
          'پاکستانی اسکول، کالج اور مسابقتی امتحانات کے طلباء کا ڈیجیٹل تعلیمی پلیٹ فارم'
        )}
        description={t(
          'BrainBuzzPakistan is an independent, privately run educational assessment and study platform serving students in English and Urdu across Pakistan. We combine structured syllabus preparation (Classes 9–12, O/A Levels, AKU-EB), competitive test readiness (CSS, FPSC, NTS, NCCIA), and verified Firebase-backed analytics.',
          'BrainBuzzPakistan ایک خودمختار تعلیمی پلیٹ فارم ہے جو پاکستان بھر کے طلباء کو انگریزی اور اردو میں بورڈ امتحانات (جماعت 9 تا 12، او/اے لیول، آغا خان بورڈ) اور مسابقتی ٹیسٹ (CSS، FPSC، NTS، NCCIA) کی معیاری تیاری اور فوری تجزیہ فراہم کرتا ہے۔'
        )}
      >
        <button type="button" onClick={() => onNavigate('classes')} className="bb-btn sm">
          {t('Explore Classes & Boards →', 'جماعتیں اور بورڈز دیکھیں')}
        </button>
        <button type="button" onClick={() => onNavigate('quiz')} className="bb-btn te sm">
          {t('Start Practice / Mock Quiz', 'پریکٹس یا ماک کوئز شروع کریں')}
        </button>
        <button type="button" onClick={() => onNavigate('contact')} className="bb-btn gh sm">
          {t('Contact Us', 'رابطہ کریں')}
        </button>
      </PageBanner>

      {/* Mission, Vision & Bilingual Accessibility */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bb-card a space-y-2" style={{ '--c': '#ff6a3d' } as React.CSSProperties}>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
            {t('Our Mission', 'ہمارا مشن')}
          </div>
          <h2 className="text-xl font-extrabold m-0">
            {t('Accessible Concept Mastery', 'معیاری تعلیم تک آسان رسائی')}
          </h2>
          <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
            {t(
              'Deliver organized, curriculum-true MCQs, notes, past papers, and timed assessments so every student across Pakistan can test readiness anytime without barriers.',
              'پاکستان کے ہر طالب علم کو منظم MCQs، نوٹس، پرانے پرچے اور ٹائمڈ امتحانات فراہم کرنا تاکہ وہ بغیر کسی رکاوٹ کے اپنی تیاری کا جائزہ لے سکیں۔'
            )}
          </p>
        </div>

        <div className="bb-card a space-y-2" style={{ '--c': '#0fb5a8' } as React.CSSProperties}>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
            {t('Our Vision', 'ہمارا وژن')}
          </div>
          <h2 className="text-xl font-extrabold m-0">
            {t('Trusted Digital Study Hub', 'معتبر ڈیجیٹل تعلیمی مرکز')}
          </h2>
          <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
            {t(
              'Unite school boards, competitive test aspirants, and verified subject teachers inside a transparent, privacy-respecting learning ecosystem powered by cloud analytics.',
              'اسکول بورڈز، مسابقتی امیدواروں اور تصدیق شدہ اساتذہ کو ایک شفاف، محفوظ اور کلاؤڈ اینالیٹکس سے مزین تعلیمی نظام میں یکجا کرنا۔'
            )}
          </p>
        </div>

        <div className="bb-card a space-y-2" style={{ '--c': '#8b5cf6' } as React.CSSProperties}>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-purple-500">
            <Languages className="w-4 h-4" />
            <span>{t('English & Urdu', 'انگریزی اور اردو')}</span>
          </div>
          <h2 className="text-xl font-extrabold m-0">
            {t('Bilingual Learning Support', 'انگریزی و اردو دو لسانی سہولت')}
          </h2>
          <p className="text-sm text-[var(--mut)] leading-relaxed m-0">
            {t(
              'Switch interface direction smoothly between English (LTR) and Urdu (RTL), filter Urdu and Bilingual MCQs, and study chapter guides for both medium tracks.',
              'کسی بھی وقت انگریزی (LTR) اور اردو (RTL) لے آؤٹ میں سوئچ کریں، اردو یا دو لسانی MCQs فلٹر کریں اور ابواب کے نوٹس پڑھیں۔'
            )}
          </p>
        </div>
      </div>

      {/* Live Coverage Metrics */}
      <MetricStrip
        items={[
          {
            value: `${questions.length}+`,
            label: t('MCQs & Explanations', 'MCQs اور وضاحتیں'),
            accentColor: '#ff6a3d',
          },
          {
            value: BOARDS.length,
            label: t('Boards & Exam Tracks', 'تعلیمی بورڈز اور ٹریکس'),
            accentColor: '#0fb5a8',
          },
          {
            value: SUBJECTS.length,
            label: t('Major Subjects', 'اہم مضامین'),
            accentColor: '#3b82f6',
          },
          {
            value: `${papers.length + studyResources.length}+`,
            label: t('Papers & Study Guides', 'پرچے اور اسٹڈی نوٹس'),
            accentColor: '#ec4899',
          },
        ]}
      />

      {/* Technology Architecture Section with Confirmed Diagram */}
      <div className="bb-panel a space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
              {t('System Design & Cloud Security', 'سسٹم ڈیزائن اور کلاؤڈ سیکیورٹی')}
            </div>
            <h2 className="text-2xl font-extrabold m-0 mt-1">
              {t('Technology Architecture', 'ٹیکنالوجی آرکیٹیکچر')}
            </h2>
            <p className="text-sm text-[var(--mut)] mt-1 mb-0 max-w-3xl">
              {t(
                'BrainBuzzPakistan runs on Google Firebase (Authentication, Cloud Firestore, Firebase Storage, and strict server-enforced Security Rules) separating the Student Portal from role-verified Teacher & Admin management.',
                'BrainBuzzPakistan گوگل فائربیس (Authentication، Cloud Firestore، Storage اور سخت سیکیورٹی رولز) پر کام کرتا ہے جو اسٹوڈنٹ پورٹل اور ایڈمن/ٹیچر کنسول کو مکمل طور پر محفوظ رکھتا ہے۔'
              )}
            </p>
          </div>
          <button type="button" onClick={() => onNavigate('privacy')} className="bb-btn gh sm shrink-0">
            {t('Privacy & Data Protection', 'پرائیویسی اور ڈیٹا تحفظ')}
          </button>
        </div>

        <div className="p-4 sm:p-6 rounded-2xl border border-[var(--ln)] bg-white">
          {!archImageFailed ? (
            <img
              src={assetUrl('assets/aistudio/76_a51720d5.png')}
              alt="BrainBuzzPakistan Technology Architecture diagram showing BrainBuzz Website, Firebase Services (Authentication, Firestore, Storage, Security Rules), Student Portal, and Admin Console"
              referrerPolicy="no-referrer"
              onError={() => setArchImageFailed(true)}
              className="w-full max-w-5xl mx-auto block h-auto rounded-xl"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-900">
              <div className="md:col-span-2 p-4 rounded-xl bg-sky-50 border border-sky-200 text-center">
                <div className="font-extrabold">BrainBuzzPakistan Website</div>
                <div className="text-xs text-slate-600">HTML · CSS · TypeScript · Responsive Bilingual UI</div>
              </div>
              <div className="md:col-span-2 p-4 rounded-xl bg-sky-50 border border-sky-200 text-center">
                <div className="font-extrabold">Firebase Services</div>
                <div className="text-xs text-slate-600">Authentication · Cloud Firestore · Storage · Security Rules</div>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                <div className="font-extrabold">Student Portal</div>
                <div className="text-xs text-slate-600">Classes, MCQs, Tests, Daily Challenge &amp; Leaderboard</div>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                <div className="font-extrabold">Admin Console</div>
                <div className="text-xs text-slate-600">Role-Verified Content, Grading &amp; User Management</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* What We Offer */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[
          {
            icon: BookOpen,
            color: '#ff6a3d',
            title: t('Multi-Board Syllabi', 'ملٹی بورڈ نصاب'),
            desc: t(
              'Curated MCQ banks and study guides for Sindh Board, Federal Board (FBISE), Punjab Board, Cambridge O & A Level, Aga Khan University (AKU-EB), CSS, and NCCIA.',
              'سندھ، فیڈرل، پنجاب، کیمبرج او/اے لیول، آغا خان بورڈ، CSS اور NCCIA کے لیے مخصوص MCQs اور اسٹڈی گائیڈز۔'
            ),
          },
          {
            icon: GraduationCap,
            color: '#0fb5a8',
            title: t('Practice & Mock Test Modes', 'پریکٹس اور ماک ٹیسٹ موڈ'),
            desc: t(
              'Learn at your own pace with instant answer feedback in Practice Mode, or simulate exam pressure with countdown timers in Mock Test Mode.',
              'پریکٹس موڈ میں فوری وضاحت کے ساتھ سیکھیں یا ماک ٹیسٹ موڈ میں وقت کی پابندی کے ساتھ حقیقی امتحان کا تجربہ کریں۔'
            ),
          },
          {
            icon: FileText,
            color: '#3b82f6',
            title: t('Notes, Past Papers & PDFs', 'نوٹس، پرانے پرچے اور PDFs'),
            desc: t(
              'Read board past papers, study notes, and formula sheets online or export clean formatted PDF copies anytime.',
              'بورڈ کے پرانے پرچے، اسٹڈی نوٹس اور فارمولا شیٹس آن لائن پڑھیں یا کسی بھی وقت PDF ڈاؤن لوڈ کریں۔'
            ),
          },
          {
            icon: BarChart3,
            color: '#16a34a',
            title: t('Analytics, Streaks & Leaderboard', 'تجزیہ، اسٹرکس اور لیڈربورڈ'),
            desc: t(
              'Every quiz auto-grades immediately, updates leaderboard points and badges, tracks Daily Challenge streaks, and exports detailed scorecards.',
              'ہر کوئز فوری طور پر چیک ہوتا ہے، لیڈربورڈ پوائنٹس اور اسٹرک اپڈیٹ کرتا ہے اور تفصیلی اسکورکارڈ محفوظ کرتا ہے۔'
            ),
          },
          {
            icon: ShieldCheck,
            color: '#ec4899',
            title: t('Server-Verified Admin Console', 'سرور سے تصدیق شدہ ایڈمن کنسول'),
            desc: t(
              'Administrative privileges and teacher standards are protected directly via Firebase Authentication tokens and Firestore Security Rules.',
              'اساتذہ اور منتظمین کے اختیارات براہِ راست Firebase Authentication اور Security Rules کے ذریعے محفوظ بنائے گئے ہیں۔'
            ),
          },
          {
            icon: Award,
            color: '#d97706',
            title: t('Transparent & Independent', 'شفاف اور خودمختار پلیٹ فارم'),
            desc: t(
              'BrainBuzzPakistan is privately operated for study preparation only. We encourage learners to always verify official exam schedules on government portals.',
              'BrainBuzzPakistan ایک نجی تعلیمی پلیٹ فارم ہے جو صرف امتحان کی تیاری کے لیے ہے؛ سرکاری شیڈول کے لیے متعلقہ اداروں کی ویب سائٹ دیکھیں۔'
            ),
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
        <h2 className="text-xl font-extrabold m-0">
          {t('Supported Boards & Competitive Exams', 'شامل تعلیمی بورڈز اور مسابقتی امتحانات')}
        </h2>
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
