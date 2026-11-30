import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import translations, { Dict, LOCALES, Locale } from './translations';

const STORAGE_KEY = 'simplydone.language';

function resolve(dict: unknown, path: string): string | undefined {
  let node: unknown = dict;
  for (const part of path.split('.')) {
    if (node && typeof node === 'object' && part in (node as Record<string, unknown>)) {
      node = (node as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof node === 'string' ? node : undefined;
}

interface I18nValue {
  lang: Locale;
  setLang: (l: Locale) => void;
  t: (path: string) => string;
  dict: Dict;
  locales: typeof LOCALES;
  nativeName: (l: Locale) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Locale>('en');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored && LOCALES.some((l) => l.code === stored)) {
          setLangState(stored as Locale);
        }
      })
      .catch(() => {});
  }, []);

  const setLang = useCallback((l: Locale) => {
    setLangState(l);
    AsyncStorage.setItem(STORAGE_KEY, l).catch(() => {});
  }, []);

  const value = useMemo<I18nValue>(() => {
    const dict = translations[lang];
    const t = (path: string) => resolve(dict, path) ?? resolve(translations.en, path) ?? path;
    return {
      lang,
      setLang,
      t,
      dict,
      locales: LOCALES,
      nativeName: (l: Locale) => LOCALES.find((x) => x.code === l)?.nativeName ?? l,
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
