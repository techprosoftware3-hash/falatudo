"use client";

import { locales, localeNames } from "@/lib/i18n/translations";
import { useI18n } from "@/lib/i18n/provider";

export function LanguageSwitcher({ dark = false }: { dark?: boolean }) {
  const { locale, setLocale } = useI18n();

  return (
    <div
      className={`flex items-center gap-0.5 rounded-full p-0.5 ${
        dark ? "bg-black/20" : "bg-gray-200"
      }`}
    >
      {locales.map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          title={localeNames[l]}
          className={`rounded-full px-2 py-1 text-xs font-semibold uppercase transition ${
            locale === l
              ? "bg-white text-[#111b21] shadow-sm"
              : dark
                ? "text-white/70 hover:text-white"
                : "text-gray-500 hover:text-gray-700"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
