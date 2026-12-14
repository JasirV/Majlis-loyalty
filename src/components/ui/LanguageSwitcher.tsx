"use client";

import { LOCALES, type Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/locale-context";
import { cn } from "@/lib/utils/cn";

const LABELS: Record<Locale, string> = {
  en: "EN",
  ar: "العربية",
};

const A11Y_LABELS: Record<Locale, string> = {
  en: "English",
  ar: "Arabic",
};

/** Two small buttons that set the language and keep it in a cookie. */
export function LanguageSwitcher() {
  const { locale, switchLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.meta.language}
      className="inline-flex items-center rounded-full border border-border bg-surface p-0.5"
      dir="ltr"
    >
      {LOCALES.map((option) => {
        const isSelected = option === locale;

        return (
          <button
            key={option}
            type="button"
            onClick={() => switchLocale(option)}
            aria-pressed={isSelected}
            aria-label={A11Y_LABELS[option]}
            className={cn(
              "inline-flex min-h-8 min-w-9 items-center justify-center rounded-full px-2.5 text-[0.65rem] font-medium transition",
              isSelected
                ? "bg-foreground text-white"
                : "text-muted hover:text-foreground",
            )}
          >
            {LABELS[option]}
          </button>
        );
      })}
    </div>
  );
}
