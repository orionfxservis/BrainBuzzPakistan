import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Eye,
  FileText,
  HelpCircle,
  Layers,
  Play,
  Share2,
  X,
} from 'lucide-react';
import { MetricStrip, SectionHeader } from '../components/ui/PlatformUI';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { isUrduText, useLanguage } from '../context/LanguageContext';
import {
  getBoardPath,
  getClassPath,
  getSubjectPath,
  PRIORITY_CLUSTER_LINKS,
  type SeoRouteEntry,
} from '../data/seoCatalog';
import { BOARDS, CHAPTERS_BY_SUBJECT, CLASS_METADATA, SUBJECTS } from '../data/syllabusData';
import {
  trBoard,
  trDifficulty,
  trGrade,
  trPaperType,
  trQuestionLang,
  trResourceType,
  trSubject,
} from '../lib/i18n';
import { exportClassPaperPdf } from '../lib/pdfExport';
import { toHref } from '../lib/router';
import type { ClassPaper, PageRoute, Question, StudyResource } from '../types';
import type { ActiveQuizConfig } from './QuizPage';

interface SeoDetailPageProps {
  entry: SeoRouteEntry;
  onOpenPath: (path: string) => void;
  onNavigate: (route: PageRoute) => void;
  onStartQuiz: (config: ActiveQuizConfig) => void;
  onOpenMcqs: (queryText: string, boardName?: string, gradeName?: string, subjectName?: string) => void;
}

export const SeoDetailPage: React.FC<SeoDetailPageProps> = ({
  entry,
  onOpenPath,
  onNavigate,
  onStartQuiz,
  onOpenMcqs,
}) => {
  const { questions, papers, studyResources, bookmarks, toggleBookmark } = useData();
  const { user } = useAuth();
  const { t, isUrdu } = useLanguage();
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [subFilterBoard, setSubFilterBoard] = useState('');
  const [subFilterSubject, setSubFilterSubject] = useState('');
  const [activePaper, setActivePaper] = useState<ClassPaper | null>(null);
  const [activeResource, setActiveResource] = useState<StudyResource | null>(null);

  const bookmarkedSet = useMemo(() => new Set(bookmarks.map((b) => b.questionId)), [bookmarks]);

  const scopeBoard = entry.board || '';
  const scopeGrade = entry.grade || '';
  const scopeSubject = entry.subject || '';

  const matchingQuestions = useMemo(() => {
    const pub = questions.filter((q) => q.isPublished);
    return pub.filter((q) => {
      if (scopeBoard && q.board !== scopeBoard) return false;
      if (scopeGrade && q.grade !== scopeGrade) return false;
      if (scopeSubject && q.subject !== scopeSubject) return false;
      if (entry.kind === 'exam' && entry.slug === 'nts') {
        return (
          q.board === 'Competitive Exams' ||
          ['English', 'Mathematics', 'Everyday Science', 'General Knowledge'].includes(q.subject)
        );
      }
      if (entry.kind === 'exam' && entry.slug === 'fpsc') {
        return (
          q.board === 'Competitive Exams' ||
          ['Pakistan Studies', 'Current Affairs', 'General Knowledge', 'Everyday Science', 'Islamic Studies'].includes(
            q.subject
          )
        );
      }
      if (entry.kind === 'exam' && entry.slug === 'mdcat') {
        return ['Biology', 'Chemistry', 'Physics', 'English'].includes(q.subject);
      }
      if (entry.kind === 'study-sub' && subFilterSubject && q.subject !== subFilterSubject) {
        return false;
      }
      return true;
    });
  }, [questions, scopeBoard, scopeGrade, scopeSubject, entry.kind, entry.slug, subFilterSubject]);

  const matchingPapers = useMemo(() => {
    const pub = papers.filter((p) => p.isPublished);
    return pub.filter((p) => {
      if (scopeBoard && p.board !== scopeBoard) return false;
      if (scopeGrade && p.grade !== scopeGrade) return false;
      if (scopeSubject && p.subject !== scopeSubject) return false;
      if (entry.kind === 'exam' && entry.slug === 'mdcat') {
        return ['Biology', 'Chemistry', 'Physics', 'English'].includes(p.subject);
      }
      if (entry.kind === 'study-sub' && subFilterBoard && p.board !== subFilterBoard) {
        return false;
      }
      return true;
    });
  }, [papers, scopeBoard, scopeGrade, scopeSubject, entry.kind, entry.slug, subFilterBoard]);

  const matchingResources = useMemo(() => {
    const pub = studyResources.filter((r) => r.isPublished);
    return pub.filter((r) => {
      if (scopeBoard && r.board !== scopeBoard) return false;
      if (scopeGrade && r.grade !== scopeGrade) return false;
      if (scopeSubject && r.subject !== scopeSubject) return false;
      if (entry.kind === 'exam' && entry.slug === 'mdcat') {
        return ['Biology', 'Chemistry', 'Physics', 'English'].includes(r.subject);
      }
      if (entry.kind === 'study-sub' && subFilterSubject && r.subject !== subFilterSubject) {
        return false;
      }
      return true;
    });
  }, [studyResources, scopeBoard, scopeGrade, scopeSubject, entry.kind, entry.slug, subFilterSubject]);

  const parentSection = useMemo(() => {
    if (entry.kind === 'class') return { label: t('Classes', 'جماعتیں'), path: '/classes/' };
    if (entry.kind === 'board') return { label: t('Boards', 'تعلیمی بورڈز'), path: '/boards/' };
    if (entry.kind === 'subject') return { label: t('Subjects', 'مضامین'), path: '/subjects/' };
    if (entry.kind === 'study-sub') return { label: t('Study Resources', 'اسٹڈی ریسورسز'), path: '/study-resources/' };
    return { label: t('Competitive Exams', 'مسابقتی امتحانات'), path: '/competitive-exams/' };
  }, [entry.kind, t]);

  const shortTitle = useMemo(() => {
    if (entry.grade) return trGrade(entry.grade, isUrdu);
    if (entry.board) return trBoard(entry.board, isUrdu);
    if (entry.subject) return trSubject(entry.subject, isUrdu);
    if (entry.slug === 'past-papers') return t('Past Papers', 'پرانے پرچے');
    if (entry.slug === 'notes') return t('Study Notes', 'اسٹڈی نوٹس');
    if (entry.slug === 'solved-questions') return t('Solved Questions', 'حل شدہ سوالات');
    return entry.slug?.toUpperCase() || entry.h1;
  }, [entry, isUrdu, t]);

  const subjectCards = useMemo(() => {
    const focusSubjects = scopeGrade
      ? CLASS_METADATA.find((c) => c.grade === scopeGrade)?.focusSubjects || SUBJECTS.map((s) => s.name)
      : entry.kind === 'exam' && entry.slug === 'mdcat'
      ? ['Biology', 'Chemistry', 'Physics', 'English']
      : entry.kind === 'exam'
      ? ['General Knowledge', 'Current Affairs', 'Everyday Science', 'Pakistan Studies', 'English', 'Islamic Studies', 'Mathematics']
      : SUBJECTS.map((s) => s.name);

    return SUBJECTS.filter((s) => focusSubjects.includes(s.name)).map((sub) => {
      const count = matchingQuestions.filter((q) => q.subject === sub.name).length;
      return { ...sub, count };
    });
  }, [scopeGrade, entry.kind, entry.slug, matchingQuestions]);

  const topicList = useMemo(() => {
    if (scopeSubject) {
      return CHAPTERS_BY_SUBJECT[scopeSubject] || ['Core Syllabus & Revision'];
    }
    if (entry.topics && entry.topics.length > 0) {
      return entry.topics;
    }
    return [];
  }, [scopeSubject, entry.topics]);

  const boardMeta = useMemo(
    () => (scopeBoard ? BOARDS.find((b) => b.name === scopeBoard) : undefined),
    [scopeBoard]
  );

  const defaultQuizSubject = useMemo(() => {
    if (scopeSubject) return scopeSubject;
    if (entry.kind === 'exam' && entry.slug === 'mdcat') return 'Biology';
    return undefined;
  }, [scopeSubject, entry.kind, entry.slug]);

  const handleCopyShareUrl = async () => {
    const fullUrl = `${window.location.origin}${toHref(entry.path)}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2200);
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRevealAll = () => {
    const next: Record<string, boolean> = {};
    matchingQuestions.slice(0, 12).forEach((q) => {
      next[q.id] = true;
    });
    setRevealedIds(next);
  };

  const handleBookmarkClick = async (q: Question) => {
    if (!user) {
      onNavigate('login');
      return;
    }
    await toggleBookmark(q);
  };

  const sampleLimit = entry.slug === 'solved-questions' ? 12 : 6;

  return (
    <article className="w-full px-4 sm:px-6 lg:px-10 py-8 space-y-8 text-start">
      {/* 1. Breadcrumb Bar + Shareable URL */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-bold text-[var(--mut)]">
          <a
            href={toHref('/')}
            onClick={(e) => {
              e.preventDefault();
              onOpenPath('/');
            }}
            className="text-[var(--mut)] hover:text-[var(--co)] no-underline"
          >
            {t('Home', 'ہوم')}
          </a>
          <ChevronRight className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
          <a
            href={toHref(parentSection.path)}
            onClick={(e) => {
              e.preventDefault();
              onOpenPath(parentSection.path);
            }}
            className="text-[var(--mut)] hover:text-[var(--co)] no-underline"
          >
            {parentSection.label}
          </a>
          <ChevronRight className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
          <span className="text-[var(--ink)]">{shortTitle}</span>
        </nav>

        <button
          type="button"
          onClick={handleCopyShareUrl}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--ln)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--co)] cursor-pointer transition-colors"
        >
          {copiedUrl ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5 text-[var(--co)]" />}
          <span>
            {copiedUrl
              ? t('Share Link Copied!', 'لنک کاپی ہو گیا!')
              : t('Share Page Link', 'صفحہ شیئر کریں')}
          </span>
          <Copy className="w-3 h-3 opacity-60" />
        </button>
      </div>

      {/* 2 & 3. Clear H1 Heading + Introduction + Online Test CTAs */}
      <header className="bb-panel a space-y-4">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--co)]">
          {entry.eyebrow}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight m-0" style={{ textWrap: 'balance' }}>
          {entry.h1}
        </h1>
        <p className="text-sm sm:text-base text-[var(--mut)] leading-relaxed max-w-4xl m-0">
          {entry.intro}
        </p>

        <div className="flex flex-wrap gap-2.5 pt-2">
          <button
            type="button"
            disabled={matchingQuestions.length === 0}
            onClick={() =>
              onStartQuiz({
                board: scopeBoard || undefined,
                grade: scopeGrade || undefined,
                subject: defaultQuizSubject,
                count: Math.min(20, Math.max(5, matchingQuestions.length)),
                mode: 'practice',
                title: `${shortTitle} Practice Quiz`,
              })
            }
            className="bb-btn te sm"
          >
            <Play className="w-4 h-4" />
            <span>{t('Start Online Practice Test', 'آن لائن پریکٹس ٹیسٹ')}</span>
          </button>

          <button
            type="button"
            disabled={matchingQuestions.length === 0}
            onClick={() =>
              onStartQuiz({
                board: scopeBoard || undefined,
                grade: scopeGrade || undefined,
                subject: defaultQuizSubject,
                count: Math.min(25, Math.max(5, matchingQuestions.length)),
                mode: 'mock',
                title: `${shortTitle} Timed Mock Exam`,
              })
            }
            className="bb-btn sm"
          >
            <Clock className="w-4 h-4" />
            <span>{t('Timed Mock Test', 'ٹائمڈ ماک ٹیسٹ')}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenMcqs('', scopeBoard, scopeGrade, scopeSubject)}
            className="bb-btn gh sm"
          >
            <BookOpen className="w-4 h-4" />
            <span>{t('Filter Full MCQ Bank', 'مکمل MCQs بینک کھولیں')}</span>
          </button>

          <a
            href={toHref('/study-resources/past-papers/')}
            onClick={(e) => {
              e.preventDefault();
              onOpenPath('/study-resources/past-papers/');
            }}
            className="bb-btn gh sm no-underline"
          >
            <FileText className="w-4 h-4" />
            <span>{t('Past Papers PDF', 'پرانے پرچے PDF')}</span>
          </a>
        </div>
      </header>

      {/* Metrics Summary */}
      <MetricStrip
        items={[
          {
            value: matchingQuestions.length,
            label: t('Verified MCQs', 'تصدیق شدہ MCQs'),
            accentColor: '#ff6a3d',
          },
          {
            value: topicList.length || subjectCards.length,
            label: scopeSubject ? t('Syllabus Chapters', 'نصاب کے ابواب') : t('Topics & Units', 'اہم موضوعات'),
            accentColor: '#0fb5a8',
          },
          {
            value: matchingPapers.length,
            label: t('Past & Model Papers', 'پرانے و ماڈل پرچے'),
            accentColor: '#3b82f6',
          },
          {
            value: matchingResources.length,
            label: t('Study Notes & Guides', 'اسٹڈی نوٹس و گائیڈز'),
            accentColor: '#16a34a',
          },
        ]}
      />

      {/* 4. Relevant Board and Syllabus Information */}
      {entry.syllabusInfo && (
        <section className="bb-panel space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
            <Layers className="w-4 h-4" />
            <span>{t('Board & Syllabus Information', 'بورڈ اور نصاب کی تفصیل')}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--co)]">
                {t('Boards & Tracks Covered', 'متعلقہ تعلیمی بورڈز')}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[var(--ink)] m-0 leading-relaxed">
                {entry.syllabusInfo.boardsCovered}
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--te)]">
                {t('Curriculum & Textbook Focus', 'نصاب اور کتابی دائرہ کار')}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[var(--ink)] m-0 leading-relaxed">
                {entry.syllabusInfo.curriculumFocus}
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--sk)]">
                {t('Assessment Blueprint', 'امتحانی پیپر پیٹرن')}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[var(--ink)] m-0 leading-relaxed">
                {entry.syllabusInfo.examPattern}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 5. Chapter-Wise Topic List */}
      {topicList.length > 0 && (
        <section className="space-y-4">
          <SectionHeader
            eyebrow={t('Chapter-Wise Preparation', 'ابواب کے لحاظ سے تیاری')}
            eyebrowColor="var(--sk)"
            title={
              scopeSubject
                ? t(`${scopeSubject} Syllabus Chapters`, `${scopeSubject} کے نصابی ابواب`)
                : t(`${shortTitle} Chapter-Wise Topics & Syllabus`, `${shortTitle} کے اہم ابواب اور موضوعات`)
            }
            subtitle={t(
              'Inspect key curriculum chapters and jump straight into topic-focused MCQ drills or online chapter tests.',
              'نصاب کے اہم ابواب دیکھیں اور فوری متعلقہ MCQs یا آن لائن چیپٹر ٹیسٹ شروع کریں۔'
            )}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {topicList.map((topic, idx) => {
              const colonIdx = topic.indexOf(':');
              const topicHead = colonIdx > 0 ? topic.slice(0, colonIdx).trim() : `Chapter ${idx + 1}`;
              const topicBody = colonIdx > 0 ? topic.slice(colonIdx + 1).trim() : topic;
              return (
                <div
                  key={topic}
                  className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface)] flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--co)] tabular-nums">
                      {topicHead}
                    </div>
                    <div className="text-sm font-extrabold mt-0.5 leading-snug">{topicBody}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenMcqs(
                        scopeSubject ? topic.split('&')[0].trim() : topicHead,
                        scopeBoard,
                        scopeGrade,
                        scopeSubject
                      )
                    }
                    className="text-xs font-bold text-[var(--te)] hover:underline shrink-0 bg-transparent border-0 cursor-pointer"
                  >
                    {t('Practice', 'مشق')} →
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Interactive Past Papers Library View (when on /study-resources/past-papers/) */}
      {entry.kind === 'study-sub' && entry.slug === 'past-papers' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHeader
              eyebrow={t('View Online or Export PDF', 'آن لائن دیکھیں یا PDF ڈاؤن لوڈ کریں')}
              eyebrowColor="var(--co)"
              title={t('Board Past Papers & Model Papers', 'بورڈ کے پرانے اور ماڈل پرچے')}
            />
            <select
              aria-label={t('Filter past papers by board', 'بورڈ کے لحاظ سے پرانے پرچے فلٹر کریں')}
              value={subFilterBoard}
              onChange={(e) => setSubFilterBoard(e.target.value)}
              className="bb-input text-sm sm:w-56"
            >
              <option value="">{t('All Boards & Exams', 'تمام تعلیمی بورڈز')}</option>
              {BOARDS.map((b) => (
                <option key={b.name} value={b.name}>
                  {trBoard(b.name, isUrdu)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchingPapers.map((paper) => {
              const color = BOARDS.find((b) => b.name === paper.board)?.color || '#3b82f6';
              return (
                <div
                  key={paper.id}
                  className="bb-card a flex flex-col justify-between gap-3"
                  style={{ '--c': color } as React.CSSProperties}
                >
                  <div>
                    <div className="text-xs font-bold mb-1" style={{ color }}>
                      {trBoard(paper.board, isUrdu)} · {trGrade(paper.grade, isUrdu)}
                    </div>
                    <h3 dir="auto" className="text-base sm:text-lg font-extrabold leading-snug mb-1.5">
                      {paper.title}
                    </h3>
                    <div className="text-xs text-[var(--mut)] tabular-nums">
                      {trSubject(paper.subject, isUrdu)} · {trPaperType(paper.paperType, isUrdu)} ·{' '}
                      {paper.year} · {paper.totalMarks} {t('Marks', 'نمبر')}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--ln)]">
                    <button
                      type="button"
                      onClick={() => setActivePaper(paper)}
                      className="bb-btn sm te flex-1"
                    >
                      <Eye className="w-4 h-4" />
                      <span>{t('View Online', 'آن لائن پڑھیں')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportClassPaperPdf(paper)}
                      className="bb-btn sm gh flex-1"
                    >
                      <Download className="w-4 h-4" />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Interactive Study Notes Library View (when on /study-resources/notes/) */}
      {entry.kind === 'study-sub' && entry.slug === 'notes' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionHeader
              eyebrow={t('Bilingual Notes & Formula Sheets', 'دو لسانی نوٹس اور فارمولا شیٹس')}
              eyebrowColor="var(--ok)"
              title={t('Read Chapter Study Notes & Guides', 'ابواب کے اسٹڈی نوٹس اور گائیڈز پڑھیں')}
            />
            <select
              aria-label={t('Filter notes by subject', 'مضمون کے لحاظ سے نوٹس فلٹر کریں')}
              value={subFilterSubject}
              onChange={(e) => setSubFilterSubject(e.target.value)}
              className="bb-input text-sm sm:w-56"
            >
              <option value="">{t('All Subjects', 'تمام مضامین')}</option>
              {SUBJECTS.map((s) => (
                <option key={s.name} value={s.name}>
                  {trSubject(s.name, isUrdu)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchingResources.map((res) => {
              const rtl = isUrduText(res.title) || res.language === 'Urdu';
              return (
                <div
                  key={res.id}
                  className="bb-card a flex flex-col justify-between gap-3"
                  style={{ '--c': '#16a34a' } as React.CSSProperties}
                >
                  <div>
                    <div className="text-xs font-extrabold text-[var(--ok)] mb-1">
                      {trResourceType(res.resourceType, isUrdu)} · {trBoard(res.board, isUrdu)} ·{' '}
                      {trGrade(res.grade, isUrdu)} · {trQuestionLang(res.language, isUrdu)}
                    </div>
                    <h3 dir={rtl ? 'rtl' : 'ltr'} className="text-base sm:text-lg font-extrabold leading-snug m-0">
                      {res.title}
                    </h3>
                    <div className="text-xs font-semibold text-[var(--co)] mt-1">
                      {trSubject(res.subject, isUrdu)}
                      {res.chapter ? ` · ${res.chapter}` : ''}
                    </div>
                    <p dir={rtl ? 'rtl' : 'ltr'} className="text-xs text-[var(--mut)] mt-2 mb-0 line-clamp-3">
                      {res.content}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveResource(res)}
                    className="bb-btn gh sm w-full"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{t('Read Full Notes', 'مکمل نوٹس پڑھیں')}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Board Grades Selector (for Board pages) */}
      {boardMeta && (
        <section className="space-y-4">
          <SectionHeader
            eyebrow={t('Classes in This Board', 'اس بورڈ کی جماعتیں')}
            eyebrowColor="var(--te)"
            title={t(`${boardMeta.name} Classes & Standards`, `${trBoard(boardMeta.name, true)} کی جماعتیں`)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {boardMeta.grades.map((grade) => {
              const gCount = matchingQuestions.filter((q) => q.grade === grade).length;
              const classPath = getClassPath(grade);
              return (
                <a
                  key={grade}
                  href={toHref(classPath)}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenPath(classPath);
                  }}
                  className="bb-card interactive no-underline text-[var(--ink)] flex flex-col justify-between"
                  style={{ '--c': boardMeta.color } as React.CSSProperties}
                >
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: boardMeta.color }}>
                      {boardMeta.shortName}
                    </div>
                    <h3 className="text-lg font-extrabold mt-1 mb-0.5">{trGrade(grade, isUrdu)}</h3>
                    <div className="text-xs text-[var(--mut)] tabular-nums">
                      {gCount} {t('MCQs', 'سوالات')}
                    </div>
                  </div>
                  <span className="text-xs font-bold mt-3 inline-flex items-center gap-1" style={{ color: boardMeta.color }}>
                    <span>{t('Open Class Hub', 'کلاس پیج کھولیں')}</span>
                    <ArrowRight className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* 7. Online Chapter / Subject Tests Grid */}
      {!scopeSubject && entry.kind !== 'study-sub' && (
        <section className="space-y-4">
          <SectionHeader
            eyebrow={t('Online Subject & Chapter Tests', 'مضمون کے لحاظ سے آن لائن ٹیسٹ')}
            eyebrowColor="var(--co)"
            title={t(`Subjects & Tests for ${shortTitle}`, `${shortTitle} کے اہم مضامین اور ٹیسٹ`)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {subjectCards.map((sub) => {
              const subHref = getSubjectPath(sub.name);
              return (
                <div
                  key={sub.name}
                  className="bb-card a flex flex-col justify-between gap-3"
                  style={{ '--c': sub.color } as React.CSSProperties}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{sub.icon}</span>
                      <span className="text-xs font-bold text-[var(--mut)] tabular-nums">
                        {sub.count} {t('MCQs', 'سوالات')}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold m-0">{trSubject(sub.name, isUrdu)}</h3>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--ln)]">
                    <a
                      href={toHref(subHref)}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenPath(subHref);
                      }}
                      className="text-xs font-bold text-[var(--mut)] hover:text-[var(--co)] no-underline"
                    >
                      {t('Subject Hub', 'مضمون پیج')}
                    </a>
                    <button
                      type="button"
                      disabled={sub.count === 0}
                      onClick={() =>
                        onStartQuiz({
                          board: scopeBoard || undefined,
                          grade: scopeGrade || undefined,
                          subject: sub.name,
                          count: Math.min(10, Math.max(5, sub.count)),
                          mode: 'practice',
                          title: `${shortTitle} · ${sub.name}`,
                        })
                      }
                      className="text-xs font-extrabold bg-transparent border-0 cursor-pointer disabled:opacity-40"
                      style={{ color: sub.color }}
                    >
                      {t('Start Test →', 'ٹیسٹ شروع کریں →')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 6 & 8. Available MCQs, Explanations & Answer References */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionHeader
            eyebrow={t('Practice Questions · Answers · References', 'معروضی سوالات · جوابات · حوالہ جات')}
            eyebrowColor="var(--ok)"
            title={t(`${shortTitle} MCQs with Explanations & Answer Keys`, `${shortTitle} کے حل شدہ MCQs مع وضاحت`)}
            actionLabel={t('Open All in MCQ Bank →', 'تمام MCQs دیکھیں')}
            onAction={() => onOpenMcqs('', scopeBoard, scopeGrade, scopeSubject)}
          />
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {entry.slug === 'solved-questions' && (
              <select
                aria-label={t('Filter solved questions by subject', 'مضمون کے لحاظ سے حل شدہ سوالات فلٹر کریں')}
                value={subFilterSubject}
                onChange={(e) => setSubFilterSubject(e.target.value)}
                className="bb-input text-xs sm:w-44"
              >
                <option value="">{t('All Subjects', 'تمام مضامین')}</option>
                {SUBJECTS.map((s) => (
                  <option key={s.name} value={s.name}>
                    {trSubject(s.name, isUrdu)}
                  </option>
                ))}
              </select>
            )}
            {matchingQuestions.length > 0 && (
              <button
                type="button"
                onClick={handleRevealAll}
                className="bb-btn gh sm"
              >
                {t('Reveal All Answers', 'تمام جوابات دکھائیں')}
              </button>
            )}
          </div>
        </div>

        {matchingQuestions.length === 0 ? (
          <div className="bb-panel text-center space-y-3">
            <p className="text-sm text-[var(--mut)] m-0">
              {t(
                'Explore all available subject questions in our full searchable MCQ Bank.',
                'اس زمرے کے تمام دستیاب سوالات کے لیے مکمل MCQs بینک ملاحظہ کریں۔'
              )}
            </p>
            <button type="button" onClick={() => onOpenMcqs('', scopeBoard, scopeGrade, scopeSubject)} className="bb-btn sm">
              {t('Browse Full MCQ Bank', 'MCQs بینک کھولیں')}
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {matchingQuestions.slice(0, sampleLimit).map((q, idx) => {
              const revealed = Boolean(revealedIds[q.id]) || entry.slug === 'solved-questions';
              const saved = bookmarkedSet.has(q.id);
              const correctOpt = q.options.find((o) => o.isCorrect);
              return (
                <div key={q.id} className="bb-panel p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-[var(--mut)]">
                      <span className="text-[var(--co)] font-extrabold tabular-nums">
                        {t(`Q${idx + 1}`, `سوال ${idx + 1}`)}
                      </span>{' '}
                      · {trBoard(q.board, isUrdu)} · {trGrade(q.grade, isUrdu)} ·{' '}
                      {trSubject(q.subject, isUrdu)} · {trDifficulty(q.difficulty, isUrdu)}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBookmarkClick(q)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                        saved
                          ? 'bg-[var(--su)] text-slate-900 border-[var(--su)]'
                          : 'bg-[var(--surface-alt)] text-[var(--mut)] border-[var(--ln)]'
                      }`}
                    >
                      <Bookmark className="w-3 h-3" />
                      <span>{saved ? t('Saved', 'محفوظ') : t('Save', 'محفوظ کریں')}</span>
                    </button>
                  </div>

                  <div dir="auto" className="font-bold text-sm sm:text-base text-[var(--ink)]">
                    {q.questionText}
                  </div>
                  {q.urduQuestionText && (
                    <div dir="rtl" className="text-sm font-semibold text-[var(--mut)]">
                      {q.urduQuestionText}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const cls =
                        revealed && opt.isCorrect
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold'
                          : 'border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)]';
                      return (
                        <div key={oIdx} dir="auto" className={`px-3 py-2 rounded-xl border text-xs sm:text-sm ${cls}`}>
                          <strong>{String.fromCharCode(65 + oIdx)}.</strong> {opt.text}
                        </div>
                      );
                    })}
                  </div>

                  {entry.slug !== 'solved-questions' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => toggleReveal(q.id)}
                        className="text-xs font-extrabold text-[var(--te)] bg-transparent border-0 p-0 cursor-pointer hover:underline"
                      >
                        {revealed
                          ? t('Hide Answer & Explanation', 'جواب چھپائیں')
                          : t('Show Answer & Explanation', 'جواب اور وضاحت دیکھیں')}
                      </button>
                    </div>
                  )}

                  {revealed && (
                    <div dir="auto" className="p-3.5 rounded-xl border border-[var(--ln)] bg-[var(--surface-soft)] text-xs sm:text-sm text-[var(--ink)] space-y-1">
                      {correctOpt && (
                        <div>
                          <strong className="text-emerald-600 dark:text-emerald-400">
                            {t('Correct Answer:', 'درست جواب:')}{' '}
                          </strong>
                          <span className="font-bold">{correctOpt.text}</span>
                        </div>
                      )}
                      {(q.explanation || q.urduExplanation) && (
                        <div>
                          <strong className="text-[var(--te)]">{t('Explanation:', 'وضاحت:')} </strong>
                          {isUrdu && q.urduExplanation ? q.urduExplanation : q.explanation}
                        </div>
                      )}
                      <div className="text-[11px] font-bold text-[var(--mut)] pt-1">
                        {t('Answer Reference:', 'نصاب حوالہ:')} {trBoard(q.board, isUrdu)} ·{' '}
                        {trGrade(q.grade, isUrdu)} · {trSubject(q.subject, isUrdu)} ({q.authorName})
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 9. Related Study Notes & Past Papers (Always rendered cleanly with direct hub links) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bb-panel space-y-3">
          <h2 className="text-xl font-extrabold m-0">{t('Related Study Notes & Formula Sheets', 'متعلقہ اسٹڈی نوٹس اور فارمولا شیٹس')}</h2>
          {matchingResources.length === 0 ? (
            <p className="text-xs sm:text-sm text-[var(--mut)] m-0 leading-relaxed">
              {t(
                'Browse chapter summaries, kinematics formulas, pH equilibrium guides, and Urdu grammar notes in our Study Notes library.',
                'تمام مضامین کے اردو و انگریزی اسٹڈی نوٹس اور فارمولا شیٹس دیکھنے کے لیے اسٹڈی نوٹس لائبریری کھولیں۔'
              )}
            </p>
          ) : (
            <div className="space-y-2.5">
              {matchingResources.slice(0, 3).map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => setActiveResource(res)}
                  className="w-full text-start p-3 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] hover:border-[var(--ok)] cursor-pointer transition-colors"
                >
                  <div className="text-[11px] font-extrabold text-[var(--ok)]">
                    {trResourceType(res.resourceType, isUrdu)} · {trQuestionLang(res.language, isUrdu)} ·{' '}
                    {trGrade(res.grade, isUrdu)}
                  </div>
                  <div dir="auto" className="text-sm font-bold mt-0.5 text-[var(--ink)]">{res.title}</div>
                </button>
              ))}
            </div>
          )}
          <a
            href={toHref('/study-resources/notes/')}
            onClick={(e) => {
              e.preventDefault();
              onOpenPath('/study-resources/notes/');
            }}
            className="bb-btn gh sm inline-flex no-underline"
          >
            {t('Browse All Study Notes →', 'تمام اسٹڈی نوٹس دیکھیں')}
          </a>
        </div>

        <div className="bb-panel space-y-3">
          <h2 className="text-xl font-extrabold m-0">{t('Related Solved Past Papers', 'متعلقہ پرانے پرچے')}</h2>
          {matchingPapers.length === 0 ? (
            <p className="text-xs sm:text-sm text-[var(--mut)] m-0 leading-relaxed">
              {t(
                'Explore available model & past paper guides, FBISE SLO sample blueprints, and PDF exports across Pakistani examination boards.',
                'پاکستانی تعلیمی بورڈز کے دستیاب ماڈل اور پرانے پرچے PDF میں دیکھیں۔'
              )}
            </p>
          ) : (
            <div className="space-y-2.5">
              {matchingPapers.slice(0, 3).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePaper(p)}
                  className="w-full text-start p-3 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] hover:border-[var(--co)] cursor-pointer transition-colors"
                >
                  <div className="text-[11px] font-extrabold text-[var(--co)]">
                    {trPaperType(p.paperType, isUrdu)} · {p.year} · {trBoard(p.board, isUrdu)}
                  </div>
                  <div dir="auto" className="text-sm font-bold mt-0.5 text-[var(--ink)]">{p.title}</div>
                </button>
              ))}
            </div>
          )}
          <a
            href={toHref('/study-resources/past-papers/')}
            onClick={(e) => {
              e.preventDefault();
              onOpenPath('/study-resources/past-papers/');
            }}
            className="bb-btn gh sm inline-flex no-underline"
          >
            {t('Open Past Papers Library →', 'پرانے پرچوں کی لائبریری')}
          </a>
        </div>
      </section>

      {/* 10. Frequently Asked Questions */}
      {entry.faqs && entry.faqs.length > 0 && (
        <section className="bb-panel space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
            <HelpCircle className="w-4 h-4" />
            <span>{t('Frequently Asked Questions', 'اکثر پوچھے گئے سوالات')}</span>
          </div>
          <div className="space-y-3">
            {entry.faqs.map((faq) => (
              <div key={faq.q} className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)]">
                <h3 className="text-sm sm:text-base font-extrabold m-0 text-[var(--ink)]">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-[var(--mut)] mt-1.5 mb-0 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 11. Internal Links to Other Classes, Boards, Subjects & Study Resources */}
      <section className="bb-panel space-y-4">
        <h2 className="text-lg font-extrabold m-0">
          {t('Explore Other Classes, Boards, Subjects & Study Resources', 'دیگر جماعتیں، بورڈز، مضامین اور اسٹڈی ریسورسز')}
        </h2>
        <div className="flex flex-wrap gap-2">
          {PRIORITY_CLUSTER_LINKS.filter((c) => c.path !== entry.path).map((cluster) => (
            <a
              key={cluster.path}
              href={toHref(cluster.path)}
              onClick={(e) => {
                e.preventDefault();
                onOpenPath(cluster.path);
              }}
              className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--co)] hover:text-[var(--co)] no-underline transition-colors"
            >
              {isUrdu ? cluster.urduLabel : cluster.label}
            </a>
          ))}
          {[
            { path: '/boards/punjab-board/', label: t('Punjab Board', 'پنجاب بورڈ') },
            { path: '/boards/aga-khan-board/', label: t('Aga Khan Board', 'آغا خان بورڈ') },
            { path: '/subjects/biology/', label: t('Biology MCQs', 'بائیولوجی MCQs') },
            { path: '/subjects/mathematics/', label: t('Mathematics MCQs', 'ریاضی MCQs') },
            { path: '/competitive-exams/fpsc/', label: t('FPSC & PPSC Prep', 'FPSC اور PPSC تیاری') },
            { path: '/competitive-exams/nts/', label: t('NTS NAT & GAT', 'NTS NAT اور GAT') },
            { path: '/study-resources/past-papers/', label: t('Solved Past Papers', 'حل شدہ پرانے پرچے') },
            { path: '/study-resources/notes/', label: t('Study Notes', 'اسٹڈی نوٹس') },
            { path: '/study-resources/solved-questions/', label: t('Solved Questions', 'حل شدہ سوالات') },
          ]
            .filter((item) => item.path !== entry.path)
            .map((item) => (
              <a
                key={item.path}
                href={toHref(item.path)}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenPath(item.path);
                }}
                className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--te)] hover:text-[var(--te)] no-underline transition-colors"
              >
                {item.label}
              </a>
            ))}
        </div>
      </section>

      {/* Online Past Paper Viewer Modal */}
      {activePaper && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bb-panel max-w-3xl w-full max-h-[88vh] overflow-y-auto relative space-y-4">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[var(--ln)]">
              <div>
                <div className="text-xs font-bold text-[var(--co)]">
                  {trBoard(activePaper.board, isUrdu)} · {trGrade(activePaper.grade, isUrdu)} ·{' '}
                  {trSubject(activePaper.subject, isUrdu)} ({activePaper.year})
                </div>
                <h2 dir="auto" className="text-xl sm:text-2xl font-extrabold mt-1 m-0">{activePaper.title}</h2>
                <div className="text-xs text-[var(--mut)] mt-1 tabular-nums">
                  {trPaperType(activePaper.paperType, isUrdu)} · {activePaper.durationMinutes}{' '}
                  {t('minutes', 'منٹ')} · {activePaper.totalMarks} {t('marks', 'نمبر')}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePaper(null)}
                aria-label={t('Close paper viewer', 'پرچہ بند کریں')}
                className="w-9 h-9 rounded-full border border-[var(--ln)] grid place-items-center bg-[var(--surface-alt)] text-[var(--ink)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-5">
              {activePaper.sections.map((sec, idx) => (
                <div key={idx} className="space-y-2">
                  <div dir="auto" className="font-extrabold text-sm sm:text-base text-[var(--te)]">{sec.heading}</div>
                  {sec.instructions && <p dir="auto" className="text-xs italic text-[var(--mut)] m-0">{sec.instructions}</p>}
                  <div className="space-y-2">
                    {sec.items.map((item, iIdx) => (
                      <div key={iIdx} dir="auto" className="p-3 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] text-sm leading-relaxed">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--ln)] flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setActivePaper(null)} className="bb-btn gh sm">
                {t('Close', 'بند کریں')}
              </button>
              <button type="button" onClick={() => exportClassPaperPdf(activePaper)} className="bb-btn sm">
                <Download className="w-4 h-4" />
                <span>{t('Download Paper PDF', 'پرچہ PDF ڈاؤن لوڈ کریں')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Study Resource Reader Modal */}
      {activeResource && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bb-panel max-w-3xl w-full max-h-[88vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[var(--ln)]">
              <div>
                <div className="text-xs font-bold text-[var(--co)]">
                  {trResourceType(activeResource.resourceType, isUrdu)} ·{' '}
                  {trBoard(activeResource.board, isUrdu)} · {trGrade(activeResource.grade, isUrdu)} ·{' '}
                  {trSubject(activeResource.subject, isUrdu)}
                </div>
                <h2 dir={isUrduText(activeResource.title) ? 'rtl' : 'ltr'} className="text-xl sm:text-2xl font-extrabold mt-1 m-0">
                  {activeResource.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveResource(null)}
                aria-label={t('Close study note', 'اسٹڈی نوٹ بند کریں')}
                className="w-9 h-9 rounded-full border border-[var(--ln)] grid place-items-center bg-[var(--surface-alt)] text-[var(--ink)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div
              dir={isUrduText(activeResource.content) ? 'rtl' : 'ltr'}
              className="p-4 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] text-sm leading-relaxed whitespace-pre-line"
            >
              {activeResource.content}
            </div>
            <div className="flex justify-end pt-2 border-t border-[var(--ln)]">
              <button type="button" onClick={() => setActiveResource(null)} className="bb-btn gh sm">
                {t('Close', 'بند کریں')}
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};
