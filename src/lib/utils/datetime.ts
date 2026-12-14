const DUBAI_TIME_ZONE = "Asia/Dubai";
const DUBAI_OFFSET = "+04:00";

type DateLocale = "en" | "ar";

/** Arabic keeps Latin digits so amounts and references stay easy to read. */
function intlLocale(locale: DateLocale): string {
  return locale === "ar" ? "ar-AE-u-nu-latn" : "en-GB";
}

const DATETIME_FORMATTERS: Record<DateLocale, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat(intlLocale("en"), {
    timeZone: DUBAI_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }),
  ar: new Intl.DateTimeFormat(intlLocale("ar"), {
    timeZone: DUBAI_TIME_ZONE,
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }),
};

const DATETIME_PARTS = new Intl.DateTimeFormat("en-GB", {
  timeZone: DUBAI_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function partsToRecord(parts: Intl.DateTimeFormatPart[]): Record<string, string> {
  const record: Record<string, string> = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      record[part.type] = part.value;
    }
  }

  return record;
}

/** Format a database timestamp in Dubai time, for example "14 Dec 2026, 18:05". */
export function formatDateTime(
  iso: string | null,
  locale: DateLocale = "en",
): string {
  if (!iso) {
    return "—";
  }

  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return DATETIME_FORMATTERS[locale].format(date);
}

/** Date only, in Dubai time. */
export function formatDate(
  iso: string | null,
  locale: DateLocale = "en",
): string {
  if (!iso) {
    return "—";
  }

  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: DUBAI_TIME_ZONE,
    day: "2-digit",
    month: locale === "ar" ? "long" : "short",
    year: "numeric",
  }).format(date);
}

/** Value for an <input type="datetime-local">, in Dubai time. */
export function toDateTimeLocalValue(iso: string | null): string {
  if (!iso) {
    return "";
  }

  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const parts = partsToRecord(DATETIME_PARTS.formatToParts(date));

  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** Default value for a new promo: the current Dubai time, minute precision. */
export function nowDateTimeLocalValue(): string {
  return toDateTimeLocalValue(new Date().toISOString());
}

/**
 * Read a datetime-local value as Dubai time and return an ISO string.
 * Returns null when the value is not a real date.
 */
export function dateTimeLocalToIso(value: string): string | null {
  const trimmed = value.trim();

  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(trimmed)) {
    return null;
  }

  const withSeconds = trimmed.length === 16 ? `${trimmed}:00` : trimmed;
  const date = new Date(`${withSeconds}${DUBAI_OFFSET}`);

  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
