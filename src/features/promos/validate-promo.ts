import { getPromoFailureMessage } from "@/lib/promos/messages";
import { normalizePromoCode } from "@/lib/promos/normalize";
import { promoValidationResponseSchema } from "@/lib/validations/promo";
import type { PromoValidationResponse } from "@/types/promo";

export interface PromoValidationInput {
  code: string;
  subtotalFils: number;
}

/**
 * Ask the server to validate a promo code.
 * The browser never calculates the discount on its own.
 */
export async function requestPromoValidation(
  input: PromoValidationInput,
  signal?: AbortSignal,
): Promise<PromoValidationResponse> {
  const response = await fetch("/api/promos/validate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      code: normalizePromoCode(input.code),
      subtotalFils: Math.max(0, Math.trunc(input.subtotalFils)),
    }),
    cache: "no-store",
    signal,
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  const parsed = promoValidationResponseSchema.safeParse(payload);

  if (!parsed.success) {
    return {
      ok: false,
      reason: "PROMO_CHECK_FAILED",
      message: getPromoFailureMessage("PROMO_CHECK_FAILED"),
    };
  }

  return parsed.data;
}
