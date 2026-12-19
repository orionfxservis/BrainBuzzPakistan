import React, { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export type AdSensePlacement =
  | 'matric-inter'
  | 'education-boards'
  | 'subject-mcqs'
  | 'mock-exams';

interface AdSenseBannerProps {
  placement: AdSensePlacement;
  slotId?: string;
  className?: string;
}

const SLOT_ENV_MAP: Record<AdSensePlacement, string | undefined> = {
  'matric-inter': import.meta.env.VITE_ADSENSE_SLOT_HOME_1,
  'education-boards': import.meta.env.VITE_ADSENSE_SLOT_HOME_2,
  'subject-mcqs': import.meta.env.VITE_ADSENSE_SLOT_HOME_3,
  'mock-exams': import.meta.env.VITE_ADSENSE_SLOT_HOME_4,
};

let adsenseScriptInjected = false;

function ensureAdSenseScript(clientId: string) {
  if (typeof document === 'undefined' || adsenseScriptInjected) return;
  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-bb-adsense="true"]'
  );
  if (existing) {
    adsenseScriptInjected = true;
    return;
  }
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
    clientId
  )}`;
  script.crossOrigin = 'anonymous';
  script.setAttribute('data-bb-adsense', 'true');
  document.head.appendChild(script);
  adsenseScriptInjected = true;
}

export const AdSenseBanner: React.FC<AdSenseBannerProps> = ({
  placement,
  slotId,
  className = '',
}) => {
  const { t } = useLanguage();
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);

  const clientId = (import.meta.env.VITE_ADSENSE_CLIENT_ID || '').trim();
  const resolvedSlot = (slotId || SLOT_ENV_MAP[placement] || '').trim();
  const isConfigured = Boolean(clientId && resolvedSlot);

  useEffect(() => {
    if (!isConfigured || pushedRef.current || !insRef.current) return;
    ensureAdSenseScript(clientId);
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense initialization errors when blocked by client extensions
    }
  }, [clientId, isConfigured]);

  return (
    <aside
      aria-label={t('Advertisement', 'اشتہار')}
      data-ad-placement={placement}
      className={`w-full flex flex-col items-center ${className}`}
    >
      <div className="w-full max-w-[728px] mx-auto">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--mut)] px-1 mb-1">
          <span>{t('Advertisement', 'اشتہار')}</span>
          <span className="tabular-nums opacity-80">728 × 90</span>
        </div>

        {isConfigured ? (
          <div className="w-full min-h-[90px] rounded-xl overflow-hidden border border-[var(--ln)] bg-[var(--surface-alt)] flex items-center justify-center">
            <ins
              ref={insRef}
              className="adsbygoogle"
              style={{ display: 'block', width: '100%', minHeight: '90px' }}
              data-ad-client={clientId}
              data-ad-slot={resolvedSlot}
              data-ad-format="horizontal"
              data-full-width-responsive="true"
            />
          </div>
        ) : (
          <div
            className="w-full min-h-[90px] rounded-xl border border-dashed border-[var(--ln)] bg-[var(--surface-alt)] px-4 py-3 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-1.5 text-center sm:text-start"
          >
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[var(--ink)]">
                {t('Google AdSense Horizontal Banner', 'گوگل ایڈسینس افقی بینر')}
              </div>
              <div className="text-[11px] text-[var(--mut)]">
                {t(
                  'Standard 728 × 90 Leaderboard Ad Unit · Responsive width',
                  'معیاری 728 × 90 لیڈربورڈ اشتہاری بینر'
                )}
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[var(--mut)] tabular-nums shrink-0">
              {t('Ad Slot Ready', 'اشتہار کی جگہ تیار')}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};
