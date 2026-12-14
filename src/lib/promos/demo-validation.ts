import type { PromoValidationRow } from "../validations/promo";

interface DemoPromo {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderFils: number;
  maxDiscountFils: number | null;
  maxUses: number | null;
  usedCount: number;
  startsInFuture?: boolean;
  expired?: boolean;
  isActive: boolean;
}

/**
 * Local promo data for development only.
 * It is used when the Supabase settings are missing and the app is not a
 * production build. Add NEXT_PUBLIC_SUPABASE_URL and
 * NEXT_PUBLIC_SUPABASE_ANON_KEY to .env to use the real database.
 */
const DEMO_PROMOS: readonly DemoPromo[] = [
  {
    code: "WELCOME10",
    discountType: "percentage",
    discountValue: 10,
    minOrderFils: 5000,
    maxDiscountFils: 5000,
    maxUses: 1000,
    usedCount: 0,
    isActive: true,
  },
  {
    code: "FIXED10",
    discountType: "fixed",
    discountValue: 1000,
    minOrderFils: 5000,
    maxDiscountFils: 1000,
    maxUses: null,
    usedCount: 0,
    isActive: true,
  },
  {
    code: "EXPIRED50",
    discountType: "percentage",
    discountValue: 50,
    minOrderFils: 0,
    maxDiscountFils: null,
    maxUses: null,
    usedCount: 0,
    expired: true,
    isActive: true,
  },
  {
    code: "SOON20",
    discountType: "percentage",
    discountValue: 20,
    minOrderFils: 0,
    maxDiscountFils: null,
    maxUses: null,
    usedCount: 0,
    startsInFuture: true,
    isActive: true,
  },
  {
    code: "INACTIVE10",
    discountType: "percentage",
    discountValue: 10,
    minOrderFils: 0,
    maxDiscountFils: null,
    maxUses: null,
    usedCount: 0,
    isActive: false,
  },
  {
    code: "MAXED",
    discountType: "percentage",
    discountValue: 25,
    minOrderFils: 0,
    maxDiscountFils: null,
    maxUses: 10,
    usedCount: 10,
    isActive: true,
  },
  {
    code: "BADCONFIG",
    discountType: "percentage",
    discountValue: 0,
    minOrderFils: 0,
    maxDiscountFils: null,
    maxUses: null,
    usedCount: 0,
    isActive: true,
  },
];

/** True when the app has no Supabase settings and is not a production build. */
export function isDemoPromoMode(): boolean {
  const hasSupabaseSettings = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  return !hasSupabaseSettings && process.env.NODE_ENV !== "production";
}

function discountFor(promo: DemoPromo, subtotalFils: number): number {
  const raw =
    promo.discountType === "percentage"
      ? Math.floor((subtotalFils * promo.discountValue) / 100)
      : promo.discountValue;

  const capped =
    promo.maxDiscountFils === null
      ? raw
      : Math.min(raw, promo.maxDiscountFils);

  return Math.max(0, Math.min(capped, subtotalFils));
}

function rejection(
  code: string,
  reason: string,
  subtotalFils: number,
  minOrderFils: number | null = null,
): PromoValidationRow {
  return {
    is_valid: false,
    reason,
    promo_id: null,
    promo_code: code,
    discount_type: null,
    discount_value: null,
    min_order_fils: minOrderFils,
    max_discount_fils: null,
    discount_fils: 0,
    total_fils: subtotalFils,
  };
}

/**
 * Build one row in the same shape as public.validate_promo().
 * The rules match the SQL function: the same order of checks and the same
 * integer discount maths.
 */
export function getDemoPromoRow(
  rawCode: string,
  subtotalFils: number,
): PromoValidationRow {
  const code = rawCode.trim().toUpperCase();
  const subtotal = Math.max(0, Math.trunc(subtotalFils));
  const promo = DEMO_PROMOS.find((item) => item.code === code);

  if (!promo) {
    return rejection(code, "INVALID_CODE", subtotal);
  }

  if (subtotal <= 0) {
    return rejection(code, "INVALID_SUBTOTAL", subtotal);
  }

  if (!promo.isActive) {
    return rejection(code, "INACTIVE", subtotal);
  }

  if (promo.startsInFuture) {
    return rejection(code, "NOT_STARTED", subtotal);
  }

  if (promo.expired) {
    return rejection(code, "EXPIRED", subtotal);
  }

  if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
    return rejection(code, "USAGE_LIMIT_REACHED", subtotal);
  }

  if (subtotal < promo.minOrderFils) {
    return rejection(code, "MIN_ORDER_NOT_MET", subtotal, promo.minOrderFils);
  }

  const discount = discountFor(promo, subtotal);

  return {
    is_valid: true,
    reason: "OK",
    promo_id: "00000000-0000-4000-8000-000000000000",
    promo_code: promo.code,
    discount_type: promo.discountType,
    discount_value: promo.discountValue,
    min_order_fils: promo.minOrderFils,
    max_discount_fils: promo.maxDiscountFils,
    discount_fils: discount,
    total_fils: subtotal - discount,
  };
}
