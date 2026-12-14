import { getPromoFailureMessage } from "./messages";
import type { PromoValidationRow } from "../validations/promo";
import type {
  PromoFailureReason,
  PromoValidationResponse,
} from "@/types/promo";

/** Reasons that public.validate_promo() can return. */
const DATABASE_REASONS: readonly PromoFailureReason[] = [
  "INVALID_CODE",
  "EXPIRED",
  "INACTIVE",
  "NOT_STARTED",
  "USAGE_LIMIT_REACHED",
  "MIN_ORDER_NOT_MET",
  "INVALID_SUBTOTAL",
];

function toFailureReason(reason: string): PromoFailureReason {
  return DATABASE_REASONS.find((known) => known === reason) ?? "PROMO_CHECK_FAILED";
}

function invalidConfiguration(): PromoValidationResponse {
  return {
    ok: false,
    reason: "INVALID_DISCOUNT_CONFIGURATION",
    message: getPromoFailureMessage("INVALID_DISCOUNT_CONFIGURATION"),
  };
}

function failureReason(reason: PromoFailureReason, minOrderFils?: number | null): PromoValidationResponse {
  const safeMinOrder =
    typeof minOrderFils === "number" && minOrderFils > 0 ? minOrderFils : undefined;

  return {
    ok: false,
    reason,
    message: getPromoFailureMessage(reason, { minOrderFils: safeMinOrder }),
    ...(safeMinOrder !== undefined && reason === "MIN_ORDER_NOT_MET"
      ? { minOrderFils: safeMinOrder }
      : {}),
  };
}

/**
 * Turn one validate_promo() row into the API response.
 * All money stays in fils. The discount is clamped here, so a bad promo row
 * can never make the total negative.
 */
export function mapPromoValidationRow(
  row: PromoValidationRow,
  requestedSubtotalFils: number,
): PromoValidationResponse {
  const subtotalFils = Math.max(0, Math.trunc(requestedSubtotalFils));

  if (!row.is_valid) {
    return failureReason(toFailureReason(row.reason), row.min_order_fils);
  }

  const { discount_type: rawType, discount_value: rawValue, promo_code: code } = row;

  if (rawType !== "percentage" && rawType !== "fixed") {
    return invalidConfiguration();
  }

  if (code === null || code.length === 0) {
    return invalidConfiguration();
  }

  if (
    rawValue === null ||
    !Number.isInteger(rawValue) ||
    rawValue <= 0 ||
    (rawType === "percentage" && rawValue > 100)
  ) {
    return invalidConfiguration();
  }

  const rawDiscount = Math.max(0, Math.trunc(row.discount_fils));

  if (rawDiscount <= 0) {
    return invalidConfiguration();
  }

  const discountFils = Math.min(rawDiscount, subtotalFils);
  const totalFils = Math.max(0, subtotalFils - discountFils);

  return {
    ok: true,
    code,
    discountType: rawType,
    discountValue: rawValue,
    discountFils,
    subtotalFils,
    totalFils,
    minOrderFils: Math.max(0, row.min_order_fils ?? 0),
    maxDiscountFils: row.max_discount_fils,
  };
}
