import React, { useMemo, useState } from 'react';
import { BookOpen, Download, ExternalLink, FileText, Search, X } from 'lucide-react';
import { ALL_GRADES, BOARDS, SUBJECTS } from '../data/syllabusData';
import { useData } from '../context/DataContext';
import { isUrduText, useLanguage } from '../context/LanguageContext';
import {
  trBoard,
  trGrade,
  trQuestionLang,
  trResourceType,
  trSubject,
} from '../lib/i18n';
import { toHref } from '../lib/router';
import type { PageRoute, ResourceType, StudyResource } from '../types';

interface StudyResourcesPageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenPath?: (path: string) => void;
}

const RESOURCE_TYPES: ResourceType[] = ['Notes', 'Study Guide', 'Formula Sheet', 'Past Paper'];

export const StudyResourcesPage: React.FC<StudyResourcesPageProps> = ({ onNavigate, onOpenPath }) => {
  const { studyResources } = useData();
  const { t, isUrdu } = useLanguage();

  const [search, setSearch] = useState('');
  const [board, setBoard] = useState('');
  const [grade, setGrade] = useState('');
  const [subject, setSubject] = useState('');
  const [resourceType, setResourceType] = useState('');
  const [language, setLanguage] = useState('');
  const [activeResource, setActiveResource] = useState<StudyResource | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return studyResources.filter((r) => {
      if (!r.isPublished) return false;
      if (board && r.board !== board) return false;
      if (grade && r.grade !== grade) return false;
      if (subject && r.subject !== subject) return false;
      if (resourceType && r.resourceType !== resourceType) return false;
      if (language && r.language !== language) return false;
      if (q) {
        const hay = `${r.title} ${r.subject} ${r.chapter || ''} ${r.board} ${r.content}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [studyResources, search, board, grade, subject, resourceType, language]);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 py-9 space-y-6 text-start">
      {/* Header */}
      <div className="bb-panel a flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-3xl">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--te)]">
            {t('Notes, Past Papers & Study Guides', 'نوٹس، پرانے پرچے اور اسٹڈی گائیڈز')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 mb-2">
            {t('Study Resources Library', 'تعلیمی نوٹس اور اسٹڈی ریسورسز')}
          </h1>
          <p className="text-sm sm:text-base text-[var(--mut)] m-0">
            {t(
              'Access bilingual English & Urdu chapter notes, formula sheets, syllabus guides, and downloadable study attachments across all Pakistani & Cambridge boards.',
              'انگریزی اور اردو میں ابواب کے نوٹس، فارمولا شیٹس، اسٹڈی گائیڈز اور بورڈ کے مطابق مواد حاصل کریں۔'
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <a
            href={toHref('/study-resources/past-papers/')}
            onClick={(e) => {
              if (onOpenPath) {
                e.preventDefault();
                onOpenPath('/study-resources/past-papers/');
              } else {
                e.preventDefault();
                onNavigate('papers');
              }
            }}
            className="bb-btn sm no-underline"
          >
            <Download className="w-4 h-4" />
            <span>{t('Past Papers', 'پرانے پرچے')}</span>
          </a>
          <a
            href={toHref('/study-resources/notes/')}
            onClick={(e) => {
              if (onOpenPath) {
                e.preventDefault();
                onOpenPath('/study-resources/notes/');
              }
            }}
            className="bb-btn gh sm no-underline"
          >
            <span>{t('Chapter Notes', 'اسٹڈی نوٹس')}</span>
          </a>
          <a
            href={toHref('/study-resources/solved-questions/')}
            onClick={(e) => {
              if (onOpenPath) {
                e.preventDefault();
                onOpenPath('/study-resources/solved-questions/');
              }
            }}
            className="bb-btn gh sm no-underline"
          >
            <span>{t('Solved Questions', 'حل شدہ سوالات')}</span>
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="bb-panel a grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-[var(--mut)] absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('Search notes, formulas, chapters...', 'نوٹس یا مضمون تلاش کریں...')}
            className="bb-input ps-10 text-sm"
          />
        </div>
        <select
          aria-label={t('Filter by board', 'بورڈ کے لحاظ سے فلٹر')}
          value={board}
          onChange={(e) => setBoard(e.target.value)}
          className="bb-input text-sm"
        >
          <option value="">{t('All Boards', 'تمام بورڈز')}</option>
          {BOARDS.map((b) => (
            <option key={b.name} value={b.name}>
              {trBoard(b.name, isUrdu)}
            </option>
          ))}
        </select>
        <select
          aria-label={t('Filter by class', 'جماعت کے لحاظ سے فلٹر')}
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          className="bb-input text-sm"
        >
          <option value="">{t('All Classes', 'تمام جماعتیں')}</option>
          {ALL_GRADES.map((g) => (
            <option key={g} value={g}>
              {trGrade(g, isUrdu)}
            </option>
          ))}
        </select>
        <select
          aria-label={t('Filter by subject', 'مضمون کے لحاظ سے فلٹر')}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="bb-input text-sm"
        >
          <option value="">{t('All Subjects', 'تمام مضامین')}</option>
          {SUBJECTS.map((s) => (
            <option key={s.name} value={s.name}>
              {trSubject(s.name, isUrdu)}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label={t('Filter by resource type', 'قسم کے لحاظ سے فلٹر')}
            value={resourceType}
            onChange={(e) => setResourceType(e.target.value)}
            className="bb-input text-xs"
          >
            <option value="">{t('All Types', 'تمام اقسام')}</option>
            {RESOURCE_TYPES.map((rt) => (
              <option key={rt} value={rt}>
                {trResourceType(rt, isUrdu)}
              </option>
            ))}
          </select>
          <select
            aria-label={t('Filter by language', 'زبان کے لحاظ سے فلٹر')}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bb-input text-xs"
          >
            <option value="">{t('Lang', 'زبان')}</option>
            <option value="English">{trQuestionLang('English', isUrdu)}</option>
            <option value="Urdu">{trQuestionLang('Urdu', isUrdu)}</option>
            <option value="Bilingual">{trQuestionLang('Bilingual', isUrdu)}</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bb-panel a text-center py-10 space-y-2">
          <FileText className="w-8 h-8 text-[var(--co)] mx-auto" />
          <p className="font-bold text-base m-0">
            {t(
              'No study resources match those filters yet.',
              'ان فلٹرز کے تحت فی الحال کوئی اسٹڈی ریسورس موجود نہیں۔'
            )}
          </p>
          <p className="text-xs text-[var(--mut)] m-0">
            {t(
              'Try clearing a filter or check Printable Class Papers for full board model papers.',
              'کوئی فلٹر ہٹا کر دوبارہ دیکھیں یا مکمل بورڈ ماڈل پیپرز کے لیے پرانے پرچوں کا صفحہ کھولیں۔'
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((res) => {
            const rtl = isUrduText(res.title) || res.language === 'Urdu';
            const accent =
              res.resourceType === 'Formula Sheet'
                ? '#3b82f6'
                : res.resourceType === 'Study Guide'
                ? '#0fb5a8'
                : res.resourceType === 'Past Paper'
                ? '#ec4899'
                : '#ff6a3d';
            return (
              <div
                key={res.id}
                className="bb-card a flex flex-col justify-between gap-4"
                style={{ '--c': accent } as React.CSSProperties}
              >
                <div>
                  <div className="text-xs font-bold text-[var(--mut)] mb-2">
                    <span style={{ color: accent }}>{trResourceType(res.resourceType, isUrdu)}</span> ·{' '}
                    {trBoard(res.board, isUrdu)} · {trGrade(res.grade, isUrdu)} ·{' '}
                    {trQuestionLang(res.language, isUrdu)}
                  </div>
                  <h2 dir={rtl ? 'rtl' : 'ltr'} className="text-lg font-extrabold leading-snug m-0">
                    {res.title}
                  </h2>
                  <div className="text-xs font-semibold text-[var(--co)] mt-1">
                    {trSubject(res.subject, isUrdu)}
                    {res.chapter ? ` · ${res.chapter}` : ''}
                  </div>
                  <p
                    dir={rtl ? 'rtl' : 'ltr'}
                    className="text-xs sm:text-sm text-[var(--mut)] mt-2.5 mb-0 line-clamp-3 whitespace-pre-line"
                  >
                    {res.content}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--ln)]">
                  <button
                    type="button"
                    onClick={() => setActiveResource(res)}
                    className="bb-btn gh sm"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{t('Read Notes', 'مکمل پڑھیں')}</span>
                  </button>
                  {res.fileUrl && (
                    <a
                      href={res.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bb-btn te sm no-underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{res.fileName || t('Attachment', 'فائل')}</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reader Modal */}
      {activeResource && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bb-panel max-w-3xl w-full max-h-[88vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[var(--ln)]">
              <div>
                <div className="text-xs font-bold text-[var(--co)]">
                  {trResourceType(activeResource.resourceType, isUrdu)} ·{' '}
                  {trBoard(activeResource.board, isUrdu)} · {trGrade(activeResource.grade, isUrdu)} ·{' '}
                  {trSubject(activeResource.subject, isUrdu)} ·{' '}
                  {trQuestionLang(activeResource.language, isUrdu)}
                </div>
                <h2
                  dir={isUrduText(activeResource.title) ? 'rtl' : 'ltr'}
                  className="text-xl sm:text-2xl font-extrabold mt-1 m-0"
                >
                  {activeResource.title}
                </h2>
                {activeResource.chapter && (
                  <div className="text-xs text-[var(--mut)] mt-1">
                    {t('Chapter:', 'باب:')} {activeResource.chapter}
                  </div>
                )}
              </div>
              <button
                type="button"
                aria-label={t('Close', 'بند کریں')}
                onClick={() => setActiveResource(null)}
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

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--ln)]">
              <span className="text-xs text-[var(--mut)]">
                {t('Prepared by', 'تیار کردہ:')} {activeResource.authorName}
              </span>
              <div className="flex gap-2">
                {activeResource.fileUrl && (
                  <a
                    href={activeResource.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bb-btn te sm no-underline"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t('Download File', 'فائل ڈاؤن لوڈ کریں')}</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveResource(null)}
                  className="bb-btn gh sm"
                >
                  {t('Close', 'بند کریں')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
