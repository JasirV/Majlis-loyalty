import { formatAed } from "../utils/money";
import type { PromoFailureReason } from "@/types/promo";

/**
 * Customer facing text for every failure reason.
 * Never show database details or stack traces.
 */
const PROMO_MESSAGES: Record<PromoFailureReason, string> = {
  INVALID_CODE:
    "That promo code is not valid. Check the spelling and try again.",
  EXPIRED: "This promo code has expired.",
  INACTIVE: "This promo code is not active right now.",
  NOT_STARTED: "This promo code is not active yet. Try it again later.",
  USAGE_LIMIT_REACHED: "This promo code has reached its limit.",
  MIN_ORDER_NOT_MET: "Your order is below the minimum for this promo code.",
  INVALID_DISCOUNT_CONFIGURATION:
    "This promo code cannot be used now. Please try another one.",
  INVALID_SUBTOTAL: "Add an item to your order before you use a promo code.",
  INVALID_REQUEST: "Enter a promo code.",
  PROMO_CHECK_FAILED: "We could not check this code now. Please try again.",
};

export function getPromoFailureMessage(
  reason: PromoFailureReason,
  context?: { minOrderFils?: number | null },
): string {
  const minOrderFils = context?.minOrderFils;

  if (reason === "MIN_ORDER_NOT_MET" && typeof minOrderFils === "number") {
    return `This promo code needs a minimum order of ${formatAed(minOrderFils)}.`;
  }

  return PROMO_MESSAGES[reason];
}
