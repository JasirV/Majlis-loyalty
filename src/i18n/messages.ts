import { formatAed } from "@/lib/utils/money";
import type { PromoFailureReason } from "@/types/promo";
import type { Dictionary } from "./index";

/** Customer text for a promo failure, in the current language. */
export function promoErrorText(
  t: Dictionary,
  reason: PromoFailureReason,
  minOrderFils?: number | null,
): string {
  const errors = t.errors;

  switch (reason) {
    case "INVALID_CODE":
      return errors.invalidCode;
    case "EXPIRED":
      return errors.expired;
    case "INACTIVE":
      return errors.inactive;
    case "NOT_STARTED":
      return errors.notStarted;
    case "USAGE_LIMIT_REACHED":
      return errors.usageLimit;
    case "MIN_ORDER_NOT_MET":
      return typeof minOrderFils === "number" && minOrderFils > 0
        ? errors.minOrder(formatAed(minOrderFils))
        : errors.invalidConfiguration;
    case "INVALID_DISCOUNT_CONFIGURATION":
      return errors.invalidConfiguration;
    case "INVALID_SUBTOTAL":
      return errors.invalidSubtotal;
    case "INVALID_REQUEST":
      return errors.invalidRequest;
    case "PROMO_CHECK_FAILED":
    default:
      return errors.promoCheckFailed;
  }
}

/** Customer text for a checkout failure, in the current language. */
export function checkoutErrorText(t: Dictionary, reason: string): string {
  const errors = t.errors;

  switch (reason) {
    case "INVALID_CART":
      return errors.invalidCart;
    case "INVALID_CODE":
      return errors.invalidCode;
    case "EXPIRED":
      return errors.expired;
    case "INACTIVE":
      return errors.inactive;
    case "NOT_STARTED":
      return errors.notStarted;
    case "USAGE_LIMIT_REACHED":
      return errors.usageLimit;
    case "MIN_ORDER_NOT_MET":
      return errors.minOrderNotMet;
    case "INVALID_DISCOUNT_CONFIGURATION":
      return errors.invalidConfiguration;
    case "INVALID_REQUEST":
      return errors.badOrderRequest;
    case "CHECKOUT_FAILED":
    default:
      return errors.checkoutFailed;
  }
}

/** Text for a promo amount, for example "10% off". */
export function promoDiscountText(
  t: Dictionary,
  discountType: "percentage" | "fixed",
  discountValue: number,
): string {
  return discountType === "percentage"
    ? t.promo.percentOff(discountValue)
    : t.promo.amountOff(formatAed(discountValue));
}
