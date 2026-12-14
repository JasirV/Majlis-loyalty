import { checkoutResponseSchema } from "@/lib/validations/checkout";
import type { CheckoutResponse } from "@/lib/validations/checkout";
import type { PlaceOrderInput } from "@/types/order";

/**
 * Send the order to the server. The browser sends ids and quantities only.
 * The same idempotency key makes a retry safe.
 */
export async function requestCheckout(
  input: PlaceOrderInput,
  idempotencyKey: string,
  signal?: AbortSignal,
): Promise<CheckoutResponse> {
  try {
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: input.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        promoCode: input.promoCode,
        idempotencyKey,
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

    const parsed = checkoutResponseSchema.safeParse(payload);

    if (!parsed.success) {
      return {
        ok: false,
        reason: "CHECKOUT_FAILED",
        message: "We could not place your order. Please try again.",
      };
    }

    return parsed.data;
  } catch {
    return {
      ok: false,
      reason: "CHECKOUT_FAILED",
      message: "We could not place your order. Check your connection and try again.",
    };
  }
}
