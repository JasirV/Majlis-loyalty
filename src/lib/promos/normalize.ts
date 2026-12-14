import { PROMO_CODE_MAX_LENGTH } from "../validations/promo";

/**
 * Trim the ends and uppercase a promo code.
 * "  welcome10 " becomes "WELCOME10".
 */
export function normalizePromoCode(value: string): string {
  return value.trim().toUpperCase().slice(0, PROMO_CODE_MAX_LENGTH);
}
