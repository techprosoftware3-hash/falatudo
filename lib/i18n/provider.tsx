"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  locales,
  translations,
  type Locale,
  type Translations,
} from "./translations";

const STORAGE_KEY = "fala-locale";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translations;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function detectLocale(): Locale {
  if (typeof window === "undefined") return "pt";
  const saved = localStorage.getItem(STORAGE_KEY) as Locale | null;
  if (saved && locales.includes(saved)) return saved;
  const nav = navigator.language.slice(0, 2).toLowerCase();
  if (locales.includes(nav as Locale)) return nav as Locale;
  return "pt";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("pt");

  useEffect(() => {
    setLocaleState(detectLocale());
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  function setLocale(locale: Locale) {
    setLocaleState(locale);
    localStorage.setItem(STORAGE_KEY, locale);
  }

  return (
    <I18nContext.Provider
      value={{ locale, setLocale, t: translations[locale] as Translations }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
