"use client";

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  localeDir,
  type Locale,
} from "./config";
import { getDictionary, type Dictionary } from "./index";

export interface LocaleContextValue {
  readonly locale: Locale;
  readonly dir: "ltr" | "rtl";
  readonly t: Dictionary;
  readonly isArabic: boolean;
  switchLocale: (next: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export interface LocaleProviderProps {
  locale: Locale;
  children: ReactNode;
}

/**
 * Makes the current language and its text available to client components.
 * The dictionary is read in the browser because it holds functions, which
 * cannot cross the server/client boundary.
 */
export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  const router = useRouter();
  const dictionary = useMemo<Dictionary>(() => getDictionary(locale), [locale]);

  const switchLocale = useCallback(
    (next: Locale) => {
      if (next === locale) {
        return;
      }

      const secure =
        window.location.protocol === "https:" ? "; secure" : "";
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax${secure}`;

      // Update the document at once, before the server render arrives.
      document.documentElement.lang = next;
      document.documentElement.dir = localeDir(next);

      router.refresh();
    },
    [locale, router],
  );

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: localeDir(locale),
      t: dictionary,
      isArabic: locale === "ar",
      switchLocale,
    }),
    [dictionary, locale, switchLocale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useI18n(): LocaleContextValue {
  const context = useContext(LocaleContext);

  if (context === null) {
    throw new Error("useI18n must be used inside LocaleProvider.");
  }

  return context;
}
