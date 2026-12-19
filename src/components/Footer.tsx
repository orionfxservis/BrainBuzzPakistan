import React, { useEffect, useState } from 'react';
import { Building2, ExternalLink, Globe, Mail, MapPin, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getDescriptivePathForRoute } from '../data/seoCatalog';
import { assetUrl, toHref } from '../lib/router';
import { triggerCookieSettings } from './CookieConsentBanner';
import type { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  variant?: 'full' | 'compact' | 'admin';
  pageName?: string;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  variant = 'full',
  pageName,
}) => {
  const { t } = useLanguage();
  const [showFloatingTop, setShowFloatingTop] = useState(false);

  useEffect(() => {
    if (variant === 'admin') {
      setShowFloatingTop(false);
      return;
    }
    const onScroll = () => {
      setShowFloatingTop(window.scrollY > 280);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [variant]);

  const handleGoToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToTopButton = (
    <button
      type="button"
      onClick={handleGoToTop}
      aria-label={t('Go to top', 'اوپر جائیں')}
      title={t('Go to top', 'اوپر جائیں')}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--ln)] bg-[var(--surface-alt)] hover:border-[var(--co)] text-[var(--ink)] font-bold text-xs cursor-pointer transition-transform hover:-translate-y-0.5"
    >
      <img
        src={assetUrl('assets/aistudio/image_325f4976.png')}
        alt=""
        aria-hidden="true"
        className="w-6 h-6 rounded-full block shrink-0"
      />
      <span>{t('Go to Top', 'اوپر جائیں')}</span>
    </button>
  );

  const bottomActionLinks = (
    <div className="flex flex-wrap items-center gap-4 sm:gap-6">
      <a
        href={assetUrl('pages/policy.html')}
        className="text-[var(--mut)] hover:text-[var(--ink)] font-semibold no-underline cursor-pointer transition-colors"
      >
        {t('Privacy Policy', 'پرائیویسی پالیسی')}
      </a>
      <a
        href={assetUrl('pages/terms-of-service.html')}
        className="text-[var(--mut)] hover:text-[var(--ink)] font-semibold no-underline cursor-pointer transition-colors"
      >
        {t('Terms of Service', 'سروس کی شرائط')}
      </a>
      <a
        href={assetUrl('pages/student-code-of-conduct.html')}
        className="text-[var(--mut)] hover:text-[var(--ink)] font-semibold no-underline cursor-pointer transition-colors"
      >
        {t('Student Code of Conduct', 'طلباء کا ضابطہ اخلاق')}
      </a>
      <a
        href={assetUrl('pages/cookies-policy.html')}
        className="text-[var(--mut)] hover:text-[var(--ink)] font-semibold no-underline cursor-pointer transition-colors"
      >
        {t('Cookies Policy', 'کوکیز پالیسی')}
      </a>
      <button
        type="button"
        onClick={triggerCookieSettings}
        className="text-[var(--mut)] hover:text-[var(--ink)] font-semibold bg-transparent border-0 p-0 cursor-pointer transition-colors"
      >
        {t('Cookie Settings', 'کوکیز ترجیحات')}
      </button>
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
      <a
        href={toHref(getDescriptivePathForRoute('contact'))}
        onClick={(e) => {
          e.preventDefault();
          onNavigate('contact');
        }}
        className="text-[var(--mut)] hover:text-[var(--ink)] font-semibold no-underline cursor-pointer transition-colors"
      >
        {t('Contact & Support', 'رابطہ اور سپورٹ')}
      </a>

      {goToTopButton}
    </div>
  );

  const floatingTopButton = showFloatingTop ? (
    <button
      type="button"
      onClick={handleGoToTop}
      aria-label={t('Go to top', 'اوپر جائیں')}
      title={t('Go to top', 'اوپر جائیں')}
      className="fixed bottom-5 end-5 z-40 w-12 h-12 rounded-full p-0 border-0 bg-transparent shadow-xl hover:scale-110 active:scale-95 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--co)]"
    >
      <img
        src={assetUrl('assets/aistudio/image_325f4976.png')}
        alt={t('Go to top', 'اوپر جائیں')}
        className="w-12 h-12 rounded-full block object-cover"
      />
    </button>
  ) : null;

  if (variant === 'admin') {
    return (
      <footer className="border-t border-[var(--ln)] bg-[var(--surface)] mt-14">
        <div className="w-full px-4 sm:px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[var(--mut)] text-start">
          <p className="m-0 font-semibold flex items-center min-h-[38px]">
            {t('© 2026 BrainBuzz Pakistan. All rights reserved.', '© 2026 BrainBuzz Pakistan۔ تمام حقوق محفوظ ہیں۔')}
          </p>
          {goToTopButton}
        </div>
      </footer>
    );
  }

  if (variant === 'compact') {
    return (
      <footer className="border-t border-[var(--ln)] bg-[var(--surface)] mt-14">
        <div className="w-full px-4 sm:px-6 lg:px-10 py-5 space-y-3 text-start">
          {pageName && (
            <div className="text-xs sm:text-sm font-extrabold text-[var(--ink)] tracking-tight">
              {pageName}
            </div>
          )}
          <div className="pt-3 border-t border-[var(--ln)] flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[var(--mut)]">
            <p className="m-0 font-semibold flex items-center min-h-[38px]">
              {t('© 2026 BrainBuzz Pakistan. All rights reserved.', '© 2026 BrainBuzz Pakistan۔ تمام حقوق محفوظ ہیں۔')}
            </p>
            {bottomActionLinks}
          </div>
        </div>
        {floatingTopButton}
      </footer>
    );
  }

  return (
    <footer className="border-t border-[var(--ln)] bg-[var(--surface)] mt-14">
      <div className="w-full px-4 sm:px-6 lg:px-10 py-10 space-y-8 text-start">
        {/* Top Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <a
              href={toHref('/')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              aria-label="BrainBuzzPakistan Home"
              className="font-extrabold text-xl inline-flex items-center gap-2.5 text-[var(--ink)] no-underline"
            >
              <span className="bg-white rounded-xl p-1 border border-[var(--ln)] shadow-sm inline-flex items-center justify-center shrink-0">
                <img
                  src={assetUrl('assets/aistudio/BrainBuzz_Pakistan__Learn_Smart__Achieve_Higher_74bd94c8.png')}
                  alt="BrainBuzzPakistan"
                  className="h-9 w-auto object-contain block"
                />
              </span>
              <span>BrainBuzzPakistan</span>
            </a>
            <p className="text-sm text-[var(--mut)] leading-relaxed max-w-md m-0">
              {t(
                'Free bilingual English & Urdu MCQ practice, timed mock tests, board past papers, study notes, daily learning streaks, PDF reports, and performance analytics for Sindh, Federal, Punjab, O & A Level, AKU-EB, CSS & NCCIA learners.',
                'سندھ، فیڈرل، پنجاب، او/اے لیول، آغا خان بورڈ، CSS اور NCCIA کے طلباء کے لیے انگریزی و اردو میں مفت MCQs پریکٹس، ٹائمڈ ماک ٹیسٹ، پرانے پرچے، اسٹڈی نوٹس اور PDF رپورٹس۔'
              )}
            </p>
          </div>

          {/* Company Details Section */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[var(--ink)]">
              {t('Company Details', 'ادارے کی تفصیلات')}
            </h3>
            <ul className="space-y-2.5 text-sm list-none p-0 m-0 text-[var(--mut)]">
              <li className="flex items-start gap-2">
                <Building2 className="w-4 h-4 text-[var(--co)] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[var(--ink)]">BrainBuzzPakistan</div>
                  <div className="text-xs">
                    {t('Private Online Study & Testing Platform', 'نجی آن لائن تعلیمی و امتحانی پلیٹ فارم')}
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-[var(--te)] shrink-0 mt-0.5" />
                <a
                  href="mailto:orionfxservis@gmail.com"
                  dir="ltr"
                  className="text-[var(--mut)] hover:text-[var(--co)] font-semibold no-underline break-all"
                >
                  orionfxservis@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[var(--sk)] shrink-0 mt-0.5" />
                <span>
                  {t('Pakistan (English & Urdu Medium)', 'پاکستان (انگریزی و اردو میڈیم)')}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Globe className="w-4 h-4 text-[var(--ok)] shrink-0 mt-0.5" />
                <a
                  href={toHref('/contact/')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('contact');
                  }}
                  className="text-[var(--mut)] hover:text-[var(--co)] font-semibold no-underline"
                >
                  {t('Student Support Desk', 'طلباء سپورٹ ڈیسک')}
                </a>
              </li>
            </ul>

            <div className="pt-2 space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]">
                {t('Follow Us', 'ہمیں فالو کریں')}
              </div>
              <div className="flex items-center gap-2.5">
                <a
                  href="https://www.facebook.com/profile.php?id=61597962472343"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="BrainBuzz Pakistan on Facebook"
                  title="Facebook"
                  className="w-9 h-9 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:text-white hover:bg-[#1877F2] hover:border-[#1877F2] inline-flex items-center justify-center transition-colors no-underline"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.4H7.7v3.2h2.7V22h3.1Z" />
                  </svg>
                </a>

                <a
                  href="https://www.instagram.com/brainbuzzpakistan/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="BrainBuzz Pakistan on Instagram"
                  title="Instagram"
                  className="w-9 h-9 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:text-white hover:bg-[#E4405F] hover:border-[#E4405F] inline-flex items-center justify-center transition-colors no-underline"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9Zm9.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
                  </svg>
                </a>

                <a
                  href="https://www.tiktok.com/@brainbuzzpakistan"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="BrainBuzz Pakistan on TikTok"
                  title="TikTok"
                  className="w-9 h-9 rounded-xl border border-[var(--ln)] bg-[var(--surface-alt)] text-[var(--ink)] hover:text-white hover:bg-black hover:border-black inline-flex items-center justify-center transition-colors no-underline"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1-2.6-2.58 2.59 2.59 0 0 1 2.6-2.58c.27 0 .53.04.77.12V9.7a5.7 5.7 0 0 0-.77-.05A5.68 5.68 0 0 0 4.18 15.3 5.68 5.68 0 0 0 9.86 21a5.68 5.68 0 0 0 5.68-5.68V9.01a7.3 7.3 0 0 0 4.28 1.38V7.3a4.3 4.3 0 0 1-3.22-1.48Z" />
                  </svg>
                </a>
              </div>
            </div>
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

        {/* Bottom Copyright, Legal Links & Go to Top Button */}
        <div className="pt-4 border-t border-[var(--ln)] flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[var(--mut)]">
          <p className="m-0 font-semibold flex items-center min-h-[38px]">
            {t('© 2026 BrainBuzz Pakistan. All rights reserved.', '© 2026 BrainBuzz Pakistan۔ تمام حقوق محفوظ ہیں۔')}
          </p>
          {bottomActionLinks}
        </div>
      </div>

      {/* Floating Go-to-Top Button when scrolled */}
      {floatingTopButton}
    </footer>
  );
};
