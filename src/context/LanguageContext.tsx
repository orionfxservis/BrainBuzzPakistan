import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { UiLanguage } from '../types';

interface LanguageContextValue {
  lang: UiLanguage;
  isUrdu: boolean;
  dir: 'ltr' | 'rtl';
  setLang: (next: UiLanguage) => void;
  toggleLang: () => void;
  t: (english: string, urdu: string) => string;
}

const STORAGE_KEY = 'brainbuzz_lang';

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  isUrdu: false,
  dir: 'ltr',
  setLang: () => {},
  toggleLang: () => {},
  t: (en) => en,
});

export function isUrduText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<UiLanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage failure
    }
    const nextDir = lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang === 'ur' ? 'ur' : 'en';
    document.documentElement.dir = nextDir;
  }, [lang]);

  const setLang = useCallback((next: UiLanguage) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'ur' : 'en'));
  }, []);

  const t = useCallback(
    (english: string, urdu: string) => (lang === 'ur' ? urdu : english),
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isUrdu: lang === 'ur',
        dir: lang === 'ur' ? 'rtl' : 'ltr',
        setLang,
        toggleLang,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  return useContext(LanguageContext);
}
