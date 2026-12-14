import { ar } from "./dictionaries/ar";
import { en, type Dictionary } from "./dictionaries/en";
import { DEFAULT_LOCALE, type Locale } from "./config";

const DICTIONARIES: Record<Locale, Dictionary> = { en, ar };

/** Text for one language. Falls back to English for an unknown value. */
export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export type { Dictionary };
