import type { PromoDiscountType } from "@/types/promo";

/** How a promo behaves right now, from the admin point of view. */
export type PromoUsageStatus =
  | "active"
  | "scheduled"
  | "expired"
  | "inactive"
  | "exhausted";

/** One row from public.promos. Money is in fils. */
export interface AdminPromo {
  readonly id: string;
  readonly code: string;
  readonly discountType: PromoDiscountType;
  readonly discountValue: number;
  readonly minOrderFils: number;
  readonly maxDiscountFils: number | null;
  readonly maxUses: number | null;
  readonly usedCount: number;
  readonly startsAt: string;
  readonly expiresAt: string | null;
  readonly isActive: boolean;
  readonly createdAt: string;
}

/** A promo with its derived status. */
export interface AdminPromoWithStatus extends AdminPromo {
  readonly status: PromoUsageStatus;
}

/** One row from public.promo_redemptions, for the history panel. */
export interface AdminRedemption {
  readonly id: string;
  readonly discountFils: number;
  readonly redeemedAt: string;
  readonly orderId: string;
  readonly customerId: string | null;
}

export interface DashboardStats {
  readonly totalPromos: number;
  readonly activePromos: number;
  readonly totalRedemptions: number;
  readonly expiredPromos: number;
}

/** Raw values from the create and edit form. */
export interface PromoFormValues {
  readonly code: string;
  readonly discountType: PromoDiscountType;
  readonly discountValue: string;
  readonly minOrderAed: string;
  readonly maxDiscountAed: string;
  readonly maxUses: string;
  readonly startsAt: string;
  readonly expiresAt: string;
  readonly isActive: boolean;
}

/** Field level errors, keyed by form field name. */
export type PromoFormFieldErrors = Partial<Record<keyof PromoFormValues, string>>;

/** What the form sends to the server action. */
export type PromoFormInput = PromoFormValues;

/** What the server writes to the database. */
export interface PromoWritePayload {
  readonly code: string;
  readonly discount_type: PromoDiscountType;
  readonly discount_value: number;
  readonly min_order_fils: number;
  readonly max_discount_fils: number | null;
  readonly max_uses: number | null;
  readonly starts_at: string;
  readonly expires_at: string | null;
  readonly is_active: boolean;
}

export type ActionResult =
  | { readonly status: "success"; readonly id?: string }
  | {
      readonly status: "error";
      readonly message: string;
      readonly fieldErrors?: PromoFormFieldErrors;
    };
