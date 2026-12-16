import React, { useEffect, useState } from 'react';
import { Cookie, Settings2, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { PageRoute } from '../types';

export interface CookieConsentState {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
  version: number;
}

const CONSENT_STORAGE_KEY = 'brainbuzz_cookie_consent';
const CONSENT_VERSION = 1;
export const OPEN_COOKIE_SETTINGS_EVENT = 'bb:open-cookie-settings';

function readStoredConsent(): CookieConsentState | null {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (typeof parsed.preferences !== 'boolean' || typeof parsed.analytics !== 'boolean') {
      return null;
    }
    return {
      essential: true,
      preferences: parsed.preferences,
      analytics: parsed.analytics,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      version: typeof parsed.version === 'number' ? parsed.version : CONSENT_VERSION,
    };
  } catch {
    return null;
  }
}

function saveConsent(preferences: boolean, analytics: boolean): CookieConsentState {
  const payload: CookieConsentState = {
    essential: true,
    preferences,
    analytics,
    updatedAt: new Date().toISOString(),
    version: CONSENT_VERSION,
  };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private mode failures
  }
  return payload;
}

export function triggerCookieSettings(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
  }
}

interface CookieConsentBannerProps {
  onNavigate: (route: PageRoute) => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({ onNavigate }) => {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [allowPreferences, setAllowPreferences] = useState(true);
  const [allowAnalytics, setAllowAnalytics] = useState(false);

  useEffect(() => {
    const existing = readStoredConsent();
    if (!existing) {
      setVisible(true);
    } else {
      setAllowPreferences(existing.preferences);
      setAllowAnalytics(existing.analytics);
    }

    const handleReopen = () => {
      const current = readStoredConsent();
      if (current) {
        setAllowPreferences(current.preferences);
        setAllowAnalytics(current.analytics);
      }
      setShowCustomize(true);
      setVisible(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleReopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleReopen);
  }, []);

  if (!visible) return null;

  const handleAcceptAll = () => {
    saveConsent(true, true);
    setAllowPreferences(true);
    setAllowAnalytics(true);
    setShowCustomize(false);
    setVisible(false);
  };

  const handleEssentialOnly = () => {
    saveConsent(false, false);
    setAllowPreferences(false);
    setAllowAnalytics(false);
    setShowCustomize(false);
    setVisible(false);
  };

  const handleSaveCustom = () => {
    saveConsent(allowPreferences, allowAnalytics);
    setShowCustomize(false);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={t('Cookie & Privacy Preferences', 'کوکیز اور رازداری کی ترجیحات')}
      className="fixed bottom-4 start-4 end-4 sm:end-auto sm:max-w-[520px] z-50 rounded-2xl border border-[var(--ln)] bg-[var(--surface)] shadow-2xl p-4 sm:p-5 text-start"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[var(--surface-soft)] border border-[var(--ln)] text-[var(--co)] inline-flex items-center justify-center shrink-0">
            <Cookie className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-[var(--ink)] m-0">
              {t('Cookies & Browser Storage', 'کوکیز اور براؤزر اسٹوریج')}
            </h2>
            <p className="text-[11px] font-bold text-[var(--te)] m-0">
              {t('Your privacy preferences', 'آپ کی رازداری کی ترجیحات')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleEssentialOnly}
          aria-label={t('Dismiss and use essential cookies only', 'بند کریں اور صرف ضروری کوکیز استعمال کریں')}
          className="w-8 h-8 rounded-lg border border-[var(--ln)] bg-[var(--surface-soft)] text-[var(--mut)] hover:text-[var(--ink)] inline-flex items-center justify-center cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs sm:text-[13px] text-[var(--mut)] leading-relaxed mt-3 mb-3">
        {t(
          'BrainBuzz Pakistan uses essential cookies and browser storage for Firebase authentication, security, and core platform features. You can accept all cookies, keep essential storage only, or customize optional preferences.',
          'BrainBuzz Pakistan Firebase توثیق، سیکیورٹی اور بنیادی ویب سائٹ افعال کے لیے ضروری کوکیز اور براؤزر اسٹوریج استعمال کرتا ہے۔ آپ تمام کوکیز قبول کر سکتے ہیں، صرف ضروری اسٹوریج رکھ سکتے ہیں، یا اختیاری ترجیحات ترتیب دے سکتے ہیں۔'
        )}{' '}
        <button
          type="button"
          onClick={() => onNavigate('cookies')}
          className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
        >
          {t('Cookies Policy', 'کوکیز پالیسی')}
        </button>{' '}
        ·{' '}
        <button
          type="button"
          onClick={() => onNavigate('privacy')}
          className="text-[var(--co)] font-bold underline bg-transparent border-0 p-0 cursor-pointer"
        >
          {t('Privacy Policy', 'پرائیویسی پالیسی')}
        </button>
      </p>

      {showCustomize && (
        <div className="mb-3 p-3 rounded-xl border border-[var(--ln)] bg-[var(--surface-soft)] space-y-2.5 text-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--te)] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[var(--ink)]">
                  {t('Essential Cookies & Security', 'ضروری کوکیز اور سیکیورٹی')}
                </div>
                <div className="text-[11px] text-[var(--mut)]">
                  {t(
                    'Required for sign-in, session protection, and core navigation.',
                    'سائن ان، سیشن تحفظ اور بنیادی نیویگیشن کے لیے لازم۔'
                  )}
                </div>
              </div>
            </div>
            <span className="text-[11px] font-extrabold text-[var(--te)] shrink-0">
              {t('Always On', 'ہمیشہ فعال')}
            </span>
          </div>

          <label className="flex items-start justify-between gap-3 cursor-pointer pt-2 border-t border-[var(--ln)]">
            <div>
              <div className="font-bold text-[var(--ink)]">
                {t('Theme & Language Preferences', 'تھیم اور زبان کی ترجیحات')}
              </div>
              <div className="text-[11px] text-[var(--mut)]">
                {t(
                  'Remembers your dark/light theme and English/Urdu selection.',
                  'آپ کی ڈارک/لائٹ تھیم اور انگریزی/اردو زبان کا انتخاب یاد رکھتا ہے۔'
                )}
              </div>
            </div>
            <input
              type="checkbox"
              checked={allowPreferences}
              onChange={(e) => setAllowPreferences(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[var(--co)] cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-start justify-between gap-3 cursor-pointer pt-2 border-t border-[var(--ln)]">
            <div>
              <div className="font-bold text-[var(--ink)]">
                {t('Optional Usage Analytics', 'اختیاری اینالیٹکس')}
              </div>
              <div className="text-[11px] text-[var(--mut)]">
                {t(
                  'Helps measure learning features and site reliability without selling student data.',
                  'طلباء کا ڈیٹا فروخت کیے بغیر تعلیمی فیچرز بہتر بنانے میں مدد کرتا ہے۔'
                )}
              </div>
            </div>
            <input
              type="checkbox"
              checked={allowAnalytics}
              onChange={(e) => setAllowAnalytics(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[var(--co)] cursor-pointer shrink-0"
            />
          </label>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleAcceptAll}
          className="px-3.5 py-2 rounded-xl bg-[var(--co)] text-white font-bold text-xs border-0 cursor-pointer hover:opacity-95 transition-opacity"
        >
          {t('Accept All', 'سب قبول کریں')}
        </button>

        <button
          type="button"
          onClick={handleEssentialOnly}
          className="px-3.5 py-2 rounded-xl border border-[var(--ln)] bg-[var(--surface-soft)] text-[var(--ink)] font-bold text-xs cursor-pointer hover:border-[var(--co)] transition-colors"
        >
          {t('Essential Only', 'صرف ضروری')}
        </button>

        {showCustomize ? (
          <button
            type="button"
            onClick={handleSaveCustom}
            className="px-3.5 py-2 rounded-xl border border-[var(--te)] bg-transparent text-[var(--te)] font-bold text-xs cursor-pointer hover:bg-[var(--surface-soft)] transition-colors"
          >
            {t('Save Preferences', 'ترجیحات محفوظ کریں')}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowCustomize(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--ln)] bg-transparent text-[var(--mut)] hover:text-[var(--ink)] font-bold text-xs cursor-pointer transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>{t('Customize', 'ترتیب دیں')}</span>
          </button>
        )}
      </div>
    </div>
  );
};
