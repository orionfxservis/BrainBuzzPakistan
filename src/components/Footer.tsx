import React from 'react';
import { ExternalLink, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getDescriptivePathForRoute } from '../data/seoCatalog';
import { toHref } from '../lib/router';
import type { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[var(--ln)] bg-[var(--surface)] mt-14">
      <div className="w-full px-4 sm:px-6 lg:px-10 py-10 space-y-8 text-start">
        {/* Top Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-extrabold text-xl flex items-center gap-2.5 bg-transparent border-0 p-0 text-[var(--ink)] cursor-pointer"
            >
              <span className="logo-badge text-base" aria-hidden="true">
                🐝
              </span>
              <span>BrainBuzzPakistan</span>
            </button>
            <p className="text-sm text-[var(--mut)] leading-relaxed max-w-md m-0">
              {t(
                'Free bilingual English & Urdu MCQ practice, timed mock tests, board past papers, study notes, daily learning streaks, PDF reports, and performance analytics for Sindh, Federal, Punjab, O & A Level, AKU-EB, CSS & NCCIA learners.',
                'سندھ، فیڈرل، پنجاب، او/اے لیول، آغا خان بورڈ، CSS اور NCCIA کے طلباء کے لیے انگریزی و اردو میں مفت MCQs پریکٹس، ٹائمڈ ماک ٹیسٹ، پرانے پرچے، اسٹڈی نوٹس اور PDF رپورٹس۔'
              )}
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[var(--ink)]">
              {t('Academic Pathways', 'تعلیمی راستے')}
            </h3>
            <ul className="space-y-1.5 text-sm list-none p-0 m-0">
              {(
                [
                  ['classes', t('Classes (9–12 & CAIE)', 'جماعتیں (9 تا 12 و کیمبرج)')],
                  ['boards', t('Education Boards', 'تعلیمی بورڈز')],
                  ['subjects', t('Subjects & Chapters', 'مضامین و ابواب')],
                  ['study-resources', t('Study Resources', 'اسٹڈی نوٹس')],
                  ['daily-challenge', t('Daily Challenge', 'ڈیلی چیلنج')],
                  ['leaderboard', t('Leaderboard', 'لیڈربورڈ')],
                ] as Array<[PageRoute, string]>
              ).map(([route, label]) => (
                <li key={route}>
                  <a
                    href={toHref(getDescriptivePathForRoute(route))}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(route);
                    }}
                    className="text-[var(--mut)] hover:text-[var(--co)] font-semibold no-underline cursor-pointer transition-colors text-start"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[var(--ink)]">
              {t('Exams & Hub', 'امتحانات و معلومات')}
            </h3>
            <ul className="space-y-1.5 text-sm list-none p-0 m-0">
              {(
                [
                  ['mcqs', t('MCQs Bank', 'MCQs بینک')],
                  ['quiz', t('Online Tests & Quiz', 'آن لائن ٹیسٹ و کوئز')],
                  ['papers', t('Past Papers PDF', 'پرانے پرچے PDF')],
                  ['css-prep', t('CSS Prep', 'CSS تیاری')],
                  ['nccia-prep', t('NCCIA Prep', 'NCCIA تیاری')],
                  ['blog', t('Blog & Announcements', 'بلاگ و اعلانات')],
                  ['about', t('About Us', 'ہمارا تعارف')],
                ] as Array<[PageRoute, string]>
              ).map(([route, label]) => (
                <li key={route}>
                  <a
                    href={toHref(getDescriptivePathForRoute(route))}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(route);
                    }}
                    className="text-[var(--mut)] hover:text-[var(--co)] font-semibold no-underline cursor-pointer transition-colors text-start"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[var(--ink)]">
              {t('Official Portals', 'سرکاری ویب سائٹس')}
            </h3>
            <ul className="space-y-1.5 text-sm list-none p-0 m-0">
              {[
                { label: 'FPSC Official (fpsc.gov.pk)', href: 'https://www.fpsc.gov.pk' },
                { label: 'PPSC Official (ppsc.gop.pk)', href: 'https://www.ppsc.gop.pk' },
                { label: 'FIA Official (fia.gov.pk)', href: 'https://www.fia.gov.pk' },
                { label: 'National Jobs Portal', href: 'https://njp.gov.pk' },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[var(--mut)] hover:text-[var(--te)] font-semibold no-underline transition-colors"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Official Disclaimer Box (Exact wording preserved) */}
        <div className="p-4 sm:p-5 rounded-2xl border border-[var(--ln)] bg-[var(--surface-alt)] flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[var(--co)] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-[var(--mut)] leading-relaxed m-0">
            <strong className="text-[var(--ink)]">Disclaimer:</strong> BrainBuzzPakistan is an independent, privately
            run study platform. It does not represent any government entity and is not affiliated with, endorsed by or
            operated by the Government of Pakistan, FPSC, PPSC, FIA or any other department; BrainBuzzPakistan is a
            private testing service.
          </p>
        </div>

        {/* Bottom Copyright & Legal Links */}
        <div className="pt-4 border-t border-[var(--ln)] flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[var(--mut)]">
          <p className="m-0 font-semibold">© 2026 BrainBuzzPakistan. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <a
              href={toHref(getDescriptivePathForRoute('privacy'))}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('privacy');
              }}
              className="text-[var(--mut)] hover:text-[var(--ink)] font-semibold no-underline cursor-pointer transition-colors"
            >
              {t('Privacy Policy', 'پرائیویسی پالیسی')}
            </a>
            <a
              href={toHref(getDescriptivePathForRoute('terms'))}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('terms');
              }}
              className="text-[var(--mut)] hover:text-[var(--ink)] font-semibold no-underline cursor-pointer transition-colors"
            >
              {t('Terms of Service', 'سروس کی شرائط')}
            </a>
            <a
              href={toHref(getDescriptivePathForRoute('delete-account'))}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('delete-account');
              }}
              className="text-rose-500 hover:text-rose-400 font-semibold no-underline cursor-pointer transition-colors"
            >
              {t('Delete My Account', 'میرا اکاؤنٹ حذف کریں')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
