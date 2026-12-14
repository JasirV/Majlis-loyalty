import { normalizePromoCode } from "@/lib/promos/normalize";
import { dateTimeLocalToIso } from "@/lib/utils/datetime";
import type { Dictionary } from "@/i18n";
import type {
  PromoFormFieldErrors,
  PromoFormValues,
  PromoWritePayload,
} from "@/types/admin";

/** Code rules match the database check on public.promos.code. */
export const PROMO_CODE_MIN_LENGTH = 3;
export const PROMO_CODE_MAX_LENGTH = 32;
const PROMO_CODE_PATTERN = /^[A-Z0-9][A-Z0-9_-]{2,31}$/;

/** AED 100,000.00 in fils. A larger discount is almost certainly a typo. */
const MAX_MONEY_FILS = 10_000_000;

/** Largest accepted number of uses. */
const MAX_USES_LIMIT = 1_000_000;

type FormMessages = Dictionary["admin"]["form"]["errors"];

export interface FormValidationOptions {
  /** Current used count on edit. A new maximum can never go below this. */
  readonly usedCount?: number;
}

export type PromoFormValidation =
  | { readonly ok: true; readonly payload: PromoWritePayload }
  | {
      readonly ok: false;
      readonly message: string;
      readonly fieldErrors: PromoFormFieldErrors;
    };

/**
 * Parse an AED amount into fils without floating point maths.
 * Returns null for a bad value. An empty string is handled by the caller.
 */
export function parseAedToFils(value: string): number | null {
  const raw = value.trim();

  if (!/^\d{1,9}(\.\d{0,2})?$/.test(raw)) {
    return null;
  }

  const [whole, fraction = ""] = raw.split(".");
  const fils = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

  if (!Number.isSafeInteger(fils) || fils > MAX_MONEY_FILS) {
    return null;
  }

  return fils;
}

/** Show fils in an AED input, for example 5300 -> "53.00". */
export function filsToAedInput(fils: number | null): string {
  if (fils === null) {
    return "";
  }

  return (fils / 100).toFixed(2);
}

function parsePositiveInteger(value: string): number | null {
  const raw = value.trim();

  if (!/^\d+$/.test(raw)) {
    return null;
  }

  const parsed = Number(raw);

  return Number.isSafeInteger(parsed) ? parsed : null;
}

/**
 * Validate the create and edit form. Every rule here is also enforced by the
 * database, so a bypassed form still cannot write bad data.
 * Messages come from the dictionary of the current language.
 */
export function validatePromoForm(
  values: PromoFormValues,
  options: FormValidationOptions,
  messages: FormMessages,
): PromoFormValidation {
  const fieldErrors: PromoFormFieldErrors = {};

  const code = normalizePromoCode(values.code);

  if (code.length < PROMO_CODE_MIN_LENGTH) {
    fieldErrors.code = messages.codeShort(PROMO_CODE_MIN_LENGTH);
  } else if (code.length > PROMO_CODE_MAX_LENGTH) {
    fieldErrors.code = messages.codeLong(PROMO_CODE_MAX_LENGTH);
  } else if (!PROMO_CODE_PATTERN.test(code)) {
    fieldErrors.code = messages.codeFormat;
  }

  let discountValue: number | null = null;

  if (values.discountType === "percentage") {
    const parsed = parsePositiveInteger(values.discountValue);

    if (parsed === null || parsed < 1 || parsed > 100) {
      fieldErrors.discountValue = messages.percentRange;
    } else {
      discountValue = parsed;
    }
  } else {
    const parsed = parseAedToFils(values.discountValue);

    if (parsed === null) {
      fieldErrors.discountValue = messages.amountFormat;
    } else if (parsed <= 0) {
      fieldErrors.discountValue = messages.amountPositive;
    } else {
      discountValue = parsed;
    }
  }

  let minOrderFils = 0;

  if (values.minOrderAed.trim() !== "") {
    const parsed = parseAedToFils(values.minOrderAed);

    if (parsed === null) {
      fieldErrors.minOrderAed = messages.minOrderFormat;
    } else {
      minOrderFils = parsed;
    }
  }

  let maxDiscountFils: number | null = null;

  if (values.maxDiscountAed.trim() !== "") {
    const parsed = parseAedToFils(values.maxDiscountAed);

    if (parsed === null) {
      fieldErrors.maxDiscountAed = messages.maxDiscountFormat;
    } else if (parsed <= 0) {
      fieldErrors.maxDiscountAed = messages.maxDiscountPositive;
    } else {
      maxDiscountFils = parsed;
    }
  }

  if (
    values.discountType === "fixed" &&
    discountValue !== null &&
    maxDiscountFils !== null &&
    maxDiscountFils < discountValue
  ) {
    fieldErrors.maxDiscountAed = messages.maxDiscountBelowFixed;
  }

  let maxUses: number | null = null;

  if (values.maxUses.trim() !== "") {
    const parsed = parsePositiveInteger(values.maxUses);

    if (parsed === null || parsed < 1 || parsed > MAX_USES_LIMIT) {
      fieldErrors.maxUses = messages.maxUsesFormat;
    } else if (options.usedCount !== undefined && parsed < options.usedCount) {
      fieldErrors.maxUses = messages.maxUsesBelowUsed(options.usedCount);
    } else {
      maxUses = parsed;
    }
  }

  const startsAtIso = dateTimeLocalToIso(values.startsAt);

  if (startsAtIso === null) {
    fieldErrors.startsAt = messages.startRequired;
  }

  let expiresAtIso: string | null = null;

  if (values.expiresAt.trim() !== "") {
    expiresAtIso = dateTimeLocalToIso(values.expiresAt);

    if (expiresAtIso === null) {
      fieldErrors.expiresAt = messages.endFormat;
    } else if (startsAtIso !== null && expiresAtIso <= startsAtIso) {
      fieldErrors.expiresAt = messages.endAfterStart;
    }
  }

  if (
    Object.keys(fieldErrors).length > 0 ||
    discountValue === null ||
    startsAtIso === null
  ) {
    return {
      ok: false,
      message: messages.fixFields,
      fieldErrors,
    };
  }

  return {
    ok: true,
    payload: {
      code,
      discount_type: values.discountType,
      discount_value: discountValue,
      min_order_fils: minOrderFils,
      max_discount_fils: maxDiscountFils,
      max_uses: maxUses,
      starts_at: startsAtIso,
      expires_at: expiresAtIso,
      is_active: values.isActive,
    },
  };
}
