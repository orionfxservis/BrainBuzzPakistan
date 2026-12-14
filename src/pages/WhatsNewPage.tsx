import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, FileText, Newspaper, X } from 'lucide-react';
import { useData } from '../context/DataContext';
import { isUrduText, useLanguage } from '../context/LanguageContext';
import { trBlogCategory, trBoard, trGrade, trQuestionLang, trSubject } from '../lib/i18n';
import type { ActiveQuizConfig } from './QuizPage';
import type { BlogCategory, BlogPost, PageRoute } from '../types';

interface WhatsNewPageProps {
  onStartQuiz: (config: ActiveQuizConfig) => void;
  onNavigate: (route: PageRoute) => void;
}

const UPDATES = [
  {
    status: 'New Syllabus',
    urStatus: 'نیا نصاب',
    date: 'Dec 2026',
    urDate: 'دسمبر 2026',
    title: 'Federal Board (FBISE) 2026 SLO Model Papers Added',
    urTitle: 'فیڈرل بورڈ (FBISE) 2026 SLO ماڈل پیپرز شامل کر دیے گئے',
    desc: 'Updated Grade 9–12 Mathematics, Physics, Chemistry, and Computer Science SLO conceptual MCQs & downloadable PDF model papers.',
    urDesc: 'جماعت 9 تا 12 کے ریاضی، فزکس، کیمسٹری اور کمپیوٹر سائنس کے نئے SLO MCQs اور ڈاؤن لوڈ کے قابل PDF ماڈل پیپرز۔',
    color: '#0fb5a8',
    actionLabel: 'Practise FBISE MCQs',
    urActionLabel: 'فیڈرل بورڈ MCQs کی مشق',
    board: 'Federal Board',
    route: 'papers' as PageRoute,
  },
  {
    status: 'Live Update',
    urStatus: 'تازہ اپڈیٹ',
    date: 'Dec 2026',
    urDate: 'دسمبر 2026',
    title: 'Sindh Board (BSEK / BIEK) Matric & Inter Past Papers',
    urTitle: 'سندھ بورڈ (BSEK / BIEK) میٹرک اور انٹر کے پرانے پرچے',
    desc: 'Added Physics Part-II and Chemistry Part-II annual & model papers with section-wise marking schemes.',
    urDesc: 'سیکشن وائز مارکنگ اسکیم کے ساتھ فزکس پارٹ II اور کیمسٹری پارٹ II کے سالانہ و ماڈل پرچے شامل کر دیے گئے۔',
    color: '#ff6a3d',
    actionLabel: 'Practise Sindh Board',
    urActionLabel: 'سندھ بورڈ کی مشق',
    board: 'Sindh Board',
    route: 'papers' as PageRoute,
  },
  {
    status: 'Exam Prep',
    urStatus: 'امتحانی تیاری',
    date: 'Dec 2026',
    urDate: 'دسمبر 2026',
    title: 'CSS MPT 2026 & NCCIA Cyber Wing Question Banks',
    urTitle: 'CSS MPT 2026 اور NCCIA سائبر ونگ سوالات بینک',
    desc: 'New PECA 2016, Digital Forensics, 1973 Constitution, and Everyday Science MCQs with instant explanations.',
    urDesc: 'پیکا 2016، ڈیجیٹل فارنزکس، 1973 کے آئین اور روزمرہ سائنس کے نئے MCQs فوری وضاحت کے ساتھ۔',
    color: '#3b82f6',
    actionLabel: 'Try CSS / NCCIA Quiz',
    urActionLabel: 'CSS / NCCIA کوئز حل کریں',
    board: 'Competitive Exams',
    route: 'css-prep' as PageRoute,
  },
  {
    status: 'Medical & CAIE',
    urStatus: 'میڈیکل اور کیمبرج',
    date: 'Dec 2026',
    urDate: 'دسمبر 2026',
    title: 'Aga Khan University (AKU-EB) & Cambridge O/A Level Sets',
    urTitle: 'آغا خان یونیورسٹی (AKU-EB) اور کیمبرج او/اے لیول سیٹس',
    desc: 'Added AKU Entry Test Biology & Chemistry reasoning MCQs plus CAIE 9702 Physics & 4024 Maths structured guides.',
    urDesc: 'آغا خان انٹری ٹیسٹ بائیولوجی و کیمسٹری کے ریزننگ MCQs اور کیمبرج فزکس و ریاضی کے اسٹڈی گائیڈز۔',
    color: '#ec4899',
    actionLabel: 'Practise AKU-EB',
    urActionLabel: 'AKU-EB کی مشق',
    board: 'Aga Khan University',
    route: 'papers' as PageRoute,
  },
  {
    status: 'Platform Feature',
    urStatus: 'پلیٹ فارم فیچر',
    date: 'Dec 2026',
    urDate: 'دسمبر 2026',
    title: 'Daily Challenge Streaks, Bookmarks & Bilingual Urdu Support',
    urTitle: 'ڈیلی چیلنج اسٹرکس، بُک مارکس اور مکمل اردو سپورٹ',
    desc: 'Save tricky MCQs to your personal bookmark vault, earn achievement badges, switch between English and Urdu, and compete on the Leaderboard.',
    urDesc: 'مشکل سوالات بُک مارک کریں، بیجز حاصل کریں، انگریزی اور اردو میں آسانی سے سوئچ کریں اور لیڈربورڈ پر مقابلہ کریں۔',
    color: '#16a34a',
    actionLabel: 'Try Daily Challenge',
    urActionLabel: 'ڈیلی چیلنج آزمائیں',
    board: undefined,
    route: 'daily-challenge' as PageRoute,
  },
  {
    status: 'Punjab BISE',
    urStatus: 'پنجاب بورڈ',
    date: 'Dec 2026',
    urDate: 'دسمبر 2026',
    title: 'Punjab Board (BISE Lahore / Rawalpindi) 2026 Guess & Past Papers',
    urTitle: 'پنجاب بورڈ (لاہور / راولپنڈی) 2026 گیس اور پرانے پرچے',
    desc: 'Updated Grade 9 Biology, Grade 10 Maths, and Grade 12 English & Computer Science MCQ sets.',
    urDesc: 'جماعت نہم بائیولوجی، دہم ریاضی اور بارہویں انگریزی و کمپیوٹر سائنس کے اپڈیٹڈ MCQs سیٹس۔',
    color: '#d97706',
    actionLabel: 'Practise Punjab Board',
    urActionLabel: 'پنجاب بورڈ کی مشق',
    board: 'Punjab Board',
    route: 'papers' as PageRoute,
  },
];

const BLOG_CATEGORIES: Array<'All' | BlogCategory> = [
  'All',
  'Study Guide',
  'Exam Alert',
  'Syllabus Update',
  'Success Tips',
];

export const WhatsNewPage: React.FC<WhatsNewPageProps> = ({ onStartQuiz, onNavigate }) => {
  const { questions, papers, blogPosts } = useData();
  const { t, isUrdu } = useLanguage();
  const [categoryFilter, setCategoryFilter] = useState<'All' | BlogCategory>('All');
  const [languageFilter, setLanguageFilter] = useState('');
  const [activeArticle, setActiveArticle] = useState<BlogPost | null>(null);

  const customQuestions = questions.filter((q) => !q.id.startsWith('seed_')).slice(0, 6);
  const customPapers = papers.filter((p) => !p.id.startsWith('paper_')).slice(0, 4);

  const visiblePosts = useMemo(() => {
    return blogPosts.filter((post) => {
      if (!post.isPublished) return false;
      if (categoryFilter !== 'All' && post.category !== categoryFilter) return false;
      if (languageFilter && post.language !== languageFilter) return false;
      return true;
    });
  }, [blogPosts, categoryFilter, languageFilter]);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-8 text-start">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
            {t('Announcements & Educational Blog', 'اعلانات اور تعلیمی بلاگ')}
          </div>
          <h1 className="a text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 mb-0">
            {t("What's New & BrainBuzzPakistan Blog", 'نئی اپڈیٹس اور تعلیمی بلاگ')}
          </h1>
          <p className="a text-[var(--mut)] mt-1">
            {t(
              'Latest board syllabus updates, educational articles, study guides, CSS & NCCIA announcements, and platform features.',
              'بورڈ سلیبس اپڈیٹس، تعلیمی مضامین، امتحانی رہنمائی اور پلیٹ فارم کی نئی سہولیات۔'
            )}
          </p>
        </div>

        <button type="button" onClick={() => onNavigate('study-resources')} className="bb-btn gh sm">
          <FileText className="w-4 h-4" />
          <span>{t('Study Resources', 'اسٹڈی نوٹس')}</span>
        </button>
      </div>

      {/* Educational Blog Section */}
      <div className="bb-panel a space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Newspaper className="w-5 h-5 text-[var(--co)]" />
            <h2 className="text-xl sm:text-2xl font-extrabold m-0">
              {t('Educational Articles & Exam Strategy', 'تعلیمی مضامین اور امتحانی حکمتِ عملی')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[var(--co)] text-white border-[var(--co)]'
                    : 'bg-[var(--surface-alt)] text-[var(--ink)] border-[var(--ln)]'
                }`}
              >
                {cat === 'All' ? t('All', 'تمام') : trBlogCategory(cat, isUrdu)}
              </button>
            ))}
            <select
              aria-label={t('Filter articles by language', 'زبان کے لحاظ سے مضامین فلٹر کریں')}
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="bb-input text-xs py-1.5 w-auto"
            >
              <option value="">{t('All Languages', 'تمام زبانیں')}</option>
              <option value="English">{trQuestionLang('English', isUrdu)}</option>
              <option value="Urdu">{trQuestionLang('Urdu', isUrdu)}</option>
              <option value="Bilingual">{trQuestionLang('Bilingual', isUrdu)}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visiblePosts.map((post) => {
            const rtl = isUrduText(post.title) || post.language === 'Urdu';
            return (
              <div
                key={post.id}
                className="p-5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-bold text-[var(--co)] mb-1.5">
                    {trBlogCategory(post.category, isUrdu)} · {trQuestionLang(post.language, isUrdu)} · {post.authorName}
                  </div>
                  <h3 dir={rtl ? 'rtl' : 'ltr'} className="text-lg font-extrabold leading-snug m-0">
                    {post.title}
                  </h3>
                  <p dir={rtl ? 'rtl' : 'ltr'} className="text-xs sm:text-sm text-[var(--mut)] mt-2 mb-0 leading-relaxed">
                    {post.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--ln)] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveArticle(post)}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[var(--te)] bg-transparent border-0 cursor-pointer p-0"
                  >
                    <span>{t('Read Full Article', 'مکمل مضمون پڑھیں')}</span>
                    <ArrowRight className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Platform & Syllabus Announcements */}
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold mb-4">
          {t('Syllabus & Platform Releases', 'نصاب اور پلیٹ فارم کی تازہ ترین اپڈیٹس')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {UPDATES.map((item) => (
            <div
              key={item.title}
              className="bb-card a flex flex-col justify-between"
              style={{ '--c': item.color } as React.CSSProperties}
            >
              <div>
                <div className="text-xs font-bold mb-2" style={{ color: item.color }}>
                  {isUrdu ? item.urStatus : item.status} · {isUrdu ? item.urDate : item.date}
                </div>
                <h3 className="text-lg font-extrabold leading-snug mb-2">
                  {isUrdu ? item.urTitle : item.title}
                </h3>
                <p className="text-sm text-[var(--mut)] leading-relaxed">
                  {isUrdu ? item.urDesc : item.desc}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[var(--ln)] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    item.board
                      ? onStartQuiz({
                          board: item.board,
                          count: 10,
                          title: `${trBoard(item.board, isUrdu)} ${t('Latest Set', 'تازہ ترین سیٹ')}`,
                        })
                      : onNavigate(item.route)
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-bold bg-transparent border-0 cursor-pointer p-0"
                  style={{ color: item.color }}
                >
                  <span>{isUrdu ? item.urActionLabel : item.actionLabel}</span>
                  <ArrowRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className="text-xs font-semibold text-[var(--mut)] hover:text-[var(--ink)] bg-transparent border-0 cursor-pointer"
                >
                  {t('View Page', 'صفحہ دیکھیں')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Teacher-Published Additions */}
      {(customQuestions.length > 0 || customPapers.length > 0) && (
        <div className="bb-panel a space-y-4">
          <h2 className="text-xl font-extrabold">
            {t('Recently Published by Teachers', 'اساتذہ کا تازہ شائع کردہ مواد')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customPapers.map((p) => (
              <div
                key={p.id}
                onClick={() => onNavigate('papers')}
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-center gap-3 cursor-pointer hover:border-[var(--co)]"
              >
                <FileText className="w-5 h-5 text-[var(--co)] shrink-0" />
                <div>
                  <div className="text-xs text-[var(--mut)] font-semibold">
                    {t('New Paper', 'نیا پرچہ')} · {trBoard(p.board, isUrdu)} · {trGrade(p.grade, isUrdu)}
                  </div>
                  <div dir="auto" className="font-bold text-sm">
                    {p.title}
                  </div>
                </div>
              </div>
            ))}
            {customQuestions.map((q) => (
              <div
                key={q.id}
                onClick={() =>
                  onStartQuiz({
                    board: q.board,
                    subject: q.subject,
                    count: 10,
                    title: `${trSubject(q.subject, isUrdu)} ${t('Latest', 'تازہ')}`,
                  })
                }
                className="p-3.5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-center gap-3 cursor-pointer hover:border-[var(--te)]"
              >
                <BookOpen className="w-5 h-5 text-[var(--te)] shrink-0" />
                <div>
                  <div className="text-xs text-[var(--mut)] font-semibold">
                    {t('New MCQ', 'نیا سوال')} · {trBoard(q.board, isUrdu)} · {trSubject(q.subject, isUrdu)}
                  </div>
                  <div dir="auto" className="font-bold text-sm line-clamp-1">
                    {isUrdu && q.urduQuestionText ? q.urduQuestionText : q.questionText}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full Article Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bb-panel max-w-3xl w-full max-h-[88vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[var(--ln)]">
              <div>
                <div className="text-xs font-bold text-[var(--co)]">
                  {trBlogCategory(activeArticle.category, isUrdu)} ·{' '}
                  {trQuestionLang(activeArticle.language, isUrdu)} · {activeArticle.authorName}
                </div>
                <h2
                  dir={isUrduText(activeArticle.title) ? 'rtl' : 'ltr'}
                  className="text-xl sm:text-2xl font-extrabold mt-1 m-0"
                >
                  {activeArticle.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label={t('Close Article', 'مضمون بند کریں')}
                onClick={() => setActiveArticle(null)}
                className="w-9 h-9 rounded-full border border-[var(--ln)] grid place-items-center bg-[var(--surface-alt)] text-[var(--ink)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              dir={isUrduText(activeArticle.content) ? 'rtl' : 'ltr'}
              className="text-sm sm:text-base leading-relaxed whitespace-pre-line text-[var(--ink)]"
            >
              {activeArticle.content}
            </div>

            <div className="pt-3 border-t border-[var(--ln)] flex justify-end">
              <button type="button" onClick={() => setActiveArticle(null)} className="bb-btn gh sm">
                {t('Close Article', 'مضمون بند کریں')}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
