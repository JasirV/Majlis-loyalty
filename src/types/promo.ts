/** Why a promo code was rejected. These are the only reasons a customer sees. */
export type PromoFailureReason =
  | "INVALID_CODE"
  | "EXPIRED"
  | "INACTIVE"
  | "NOT_STARTED"
  | "USAGE_LIMIT_REACHED"
  | "MIN_ORDER_NOT_MET"
  | "INVALID_DISCOUNT_CONFIGURATION"
  | "INVALID_SUBTOTAL"
  | "INVALID_REQUEST"
  | "PROMO_CHECK_FAILED";

export type PromoDiscountType = "percentage" | "fixed";

/** A promo code that passed server validation for one subtotal. */
export interface PromoSuccessResponse {
  readonly ok: true;
  readonly code: string;
  readonly discountType: PromoDiscountType;
  readonly discountValue: number;
  readonly discountFils: number;
  readonly subtotalFils: number;
  readonly totalFils: number;
  readonly minOrderFils: number;
  readonly maxDiscountFils: number | null;
}

export interface PromoErrorResponse {
  readonly ok: false;
  readonly reason: PromoFailureReason;
  readonly message: string;
  readonly minOrderFils?: number;
}

export type PromoValidationResponse =
  | PromoSuccessResponse
  | PromoErrorResponse;

/** The applied promo, without the response flag. */
export type AppliedPromo = Omit<PromoSuccessResponse, "ok">;

/** Shown error, ready for the UI. */
export interface PromoError {
  readonly reason: PromoFailureReason;
  readonly message: string;
  readonly minOrderFils?: number;
}

export type PromoStatus = "idle" | "loading" | "applied" | "error";
