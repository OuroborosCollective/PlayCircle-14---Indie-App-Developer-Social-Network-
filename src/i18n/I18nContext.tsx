import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  interpolate,
  LANGUAGE_STORAGE_KEY,
  resolveSupportedLanguage,
  type SupportedLanguage,
} from './types';
import { TRANSLATIONS, type TranslationMessages } from './translations';

interface I18nContextValue {
  lang: SupportedLanguage;
  setLanguage: (next: SupportedLanguage) => void;
  messages: TranslationMessages;
  format: (template: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getInitialLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return 'de';
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved) return resolveSupportedLanguage(saved);
  } catch {
    // Ignore storage access errors in restricted frames
  }
  return 'de';
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<SupportedLanguage>(getInitialLanguage);

  const setLanguage = (next: SupportedLanguage) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
      } catch {
        // Ignore storage write error
      }
    }
  };

  const messages = TRANSLATIONS[lang];

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.title = messages.app.documentTitle;

      const setMeta = (selector: string, content: string) => {
        const el = document.querySelector<HTMLMetaElement>(selector);
        if (el) el.content = content;
      };
      setMeta('meta[name="description"]', messages.app.metaDescription);
      setMeta('meta[property="og:title"]', messages.app.documentTitle);
      setMeta('meta[property="og:description"]', messages.app.metaDescription);
      setMeta('meta[name="twitter:title"]', messages.app.documentTitle);
      setMeta('meta[name="twitter:description"]', messages.app.metaDescription);

      const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (canonical && typeof window !== 'undefined') {
        canonical.href = `${window.location.origin}${window.location.pathname}`;
      }
    }
  }, [lang, messages.app.documentTitle, messages.app.metaDescription]);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLanguage,
      messages,
      format: interpolate,
    }),
    [lang, messages]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      lang: 'de',
      setLanguage: () => {},
      messages: TRANSLATIONS.de,
      format: interpolate,
    };
  }
  return ctx;
}
