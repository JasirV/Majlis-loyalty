import { NextResponse } from "next/server";

import { priceCart } from "@/features/checkout/pricing";
import { getPromoFailureMessage } from "@/lib/promos/messages";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import {
  checkoutRequestSchema,
  checkoutResultRowsSchema,
} from "@/lib/validations/checkout";
import type { PromoFailureReason } from "@/types/promo";

export const runtime = "nodejs";

/** Database exception names mapped to customer messages. */
const PROMO_FAILURES: Record<
  string,
  { reason: PromoFailureReason; status: number }
> = {
  INVALID_PROMO_CODE: { reason: "INVALID_CODE", status: 422 },
  PROMO_INACTIVE: { reason: "INACTIVE", status: 409 },
  PROMO_NOT_STARTED: { reason: "NOT_STARTED", status: 409 },
  PROMO_EXPIRED: { reason: "EXPIRED", status: 409 },
  PROMO_USAGE_LIMIT_REACHED: { reason: "USAGE_LIMIT_REACHED", status: 409 },
  PROMO_MIN_ORDER_NOT_MET: { reason: "MIN_ORDER_NOT_MET", status: 422 },
  PROMO_NO_DISCOUNT: {
    reason: "INVALID_DISCOUNT_CONFIGURATION",
    status: 422,
  },
};

function errorResponse(reason: string, message: string, status: number) {
  return NextResponse.json({ ok: false, reason, message }, { status });
}

function orderReference(orderId: string): string {
  return `MJ-${orderId.slice(0, 8).toUpperCase()}`;
}

/** Pick the database exception name from a Postgres or PostgREST message. */
function readFailureName(message: string): string | null {
  const names = Object.keys(PROMO_FAILURES);
  return names.find((name) => message.includes(name)) ?? null;
}

/**
 * POST /api/checkout
 * Prices come from the server catalog. The database function does the promo
 * check, the discount, the order, the redemption and the counter in one
 * transaction. A repeated idempotency key returns the first order.
 */
export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return errorResponse("INVALID_REQUEST", "We could not read this order.", 400);
  }

  const parsed = checkoutRequestSchema.safeParse(payload);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return errorResponse(
      "INVALID_REQUEST",
      firstIssue?.message ?? "Your cart is not valid.",
      400,
    );
  }

  const cart = priceCart(parsed.data.items);

  if (!cart.ok) {
    return errorResponse("INVALID_CART", cart.message, 400);
  }

  try {
    // The service role key keeps the checkout RPC off the public API. A
    // missing key must never fall back to the anon key: that would let a
    // client call complete_checkout() directly with its own subtotal.
    const admin = createSupabaseAdminClient();

    if (!admin) {
      console.error(
        "[checkout] SUPABASE_SERVICE_ROLE_KEY is not set. Checkout is disabled.",
      );
      return errorResponse(
        "CHECKOUT_FAILED",
        "We could not place your order. Please try again.",
        503,
      );
    }

    const supabase = admin;

    const { data, error } = await supabase.rpc("complete_checkout", {
      p_code: parsed.data.promoCode,
      p_subtotal_fils: cart.subtotalFils,
      p_customer_id: null,
      p_idempotency_key: parsed.data.idempotencyKey,
    });

    if (error) {
      const failureName = readFailureName(error.message);

      if (failureName) {
        const failure = PROMO_FAILURES[failureName];
        return errorResponse(
          failure.reason,
          getPromoFailureMessage(failure.reason),
          failure.status,
        );
      }

      if (error.message.includes("INVALID_SUBTOTAL")) {
        return errorResponse("INVALID_CART", "Your cart is empty.", 400);
      }

      console.error("[checkout] rpc failed:", error.message);
      return errorResponse(
        "CHECKOUT_FAILED",
        "We could not place your order. Please try again.",
        500,
      );
    }

    const rows = checkoutResultRowsSchema.safeParse(data);

    if (!rows.success || rows.data.length === 0) {
      console.error("[checkout] unexpected rpc payload");
      return errorResponse(
        "CHECKOUT_FAILED",
        "We could not place your order. Please try again.",
        500,
      );
    }

    const row = rows.data[0];

    return NextResponse.json(
      {
        ok: true,
        isReplay: row.is_replay,
        order: {
          id: row.order_id,
          reference: orderReference(row.order_id),
          status: row.status,
          subtotalFils: row.subtotal_fils,
          discountFils: row.discount_fils,
          totalFils: row.total_fils,
          promoCode: row.promo_code,
          createdAt: row.created_at,
        },
      },
      { status: 200 },
    );
  } catch (cause) {
    console.error("[checkout] request failed:", cause);
    return errorResponse(
      "CHECKOUT_FAILED",
      "We could not place your order. Please try again.",
      500,
    );
  }
}
