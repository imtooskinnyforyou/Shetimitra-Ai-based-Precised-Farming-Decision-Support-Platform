"use client";

import React, { createContext, useContext, useState, ReactNode, useMemo, useEffect } from 'react';
import en from './locales/en.json';
import hi from './locales/hi.json';
import mr from './locales/mr.json';

type Locale = 'en' | 'hi' | 'mr';

const translations: Record<Locale, any> = {
  en,
  hi,
  mr,
};

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, defaultVal?: string, values?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [locale, setLocale] = useState<Locale>(() => {
    if (typeof window !== 'undefined') {
      return (window.localStorage.getItem('locale') as Locale) || 'en';
    }
    return 'en';
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    window.localStorage.setItem('locale', locale);
  }, [locale]);

  const t = (key: string, defaultVal?: string, values?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let result: unknown = translations[locale];

    for (const k of keys) {
      result = (result as any)?.[k];
      if (result === undefined) {
        // Fallback to English if translation is missing
        let fallback: unknown = translations.en;
        for (const fk of keys) {
          fallback = (fallback as any)?.[fk];
          if (fallback === undefined) return defaultVal ?? key;
        }
        result = fallback;
      }
    }

    const resolved = typeof result === 'string' ? result : defaultVal ?? key;

    if (values && typeof resolved === 'string') {
      return resolved.replace(/\{\{(\w+)\}\}/g, (_match, name) => {
        const value = values[name];
        return value !== undefined ? String(value) : `{{${name}}}`;
      });
    }

    return resolved;
  };
  
  const value = useMemo(() => ({
    locale,
    setLocale,
    t
  }), [locale]);

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
