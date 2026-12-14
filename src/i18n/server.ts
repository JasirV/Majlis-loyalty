import { cookies } from "next/headers";

import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isLocale,
  localeDir,
  type Locale,
} from "./config";
import { getDictionary, type Dictionary } from "./index";

/** The language from the cookie. English when the cookie is missing. */
export function getLocale(): Locale {
  const value = cookies().get(LOCALE_COOKIE)?.value;

  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export interface ServerI18n {
  readonly locale: Locale;
  readonly dir: "ltr" | "rtl";
  readonly t: Dictionary;
}

/** Everything a server component needs for one language. */
export function getServerI18n(): ServerI18n {
  const locale = getLocale();

  return {
    locale,
    dir: localeDir(locale),
    t: getDictionary(locale),
  };
}
