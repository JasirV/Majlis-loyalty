import { NextResponse } from "next/server";

import {
  getDemoPromoRow,
  isDemoPromoMode,
} from "@/lib/promos/demo-validation";
import { mapPromoValidationRow } from "@/lib/promos/map-validation";
import { getPromoFailureMessage } from "@/lib/promos/messages";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  promoValidationRequestSchema,
  promoValidationRowsSchema,
} from "@/lib/validations/promo";

export const runtime = "nodejs";

function errorResponse(
  reason: "INVALID_REQUEST" | "PROMO_CHECK_FAILED",
  status: number,
) {
  return NextResponse.json(
    { ok: false, reason, message: getPromoFailureMessage(reason) },
    { status },
  );
}

/**
 * POST /api/promos/validate
 * Checks a promo code against Supabase. Read only: it never increases used_count.
 * The Supabase anon key stays on the server. No service role key is used here.
 */
export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return errorResponse("INVALID_REQUEST", 400);
  }

  const parsed = promoValidationRequestSchema.safeParse(payload);

  if (!parsed.success) {
    return errorResponse("INVALID_REQUEST", 400);
  }

  // No Supabase settings in a development build: use the local demo codes.
  if (isDemoPromoMode()) {
    console.warn(
      "[promo-validation] demo codes in use. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env to use the database.",
    );
    const result = mapPromoValidationRow(
      getDemoPromoRow(parsed.data.code, parsed.data.subtotalFils),
      parsed.data.subtotalFils,
    );
    return NextResponse.json(result, { status: result.ok ? 200 : 422 });
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.rpc("validate_promo", {
      p_code: parsed.data.code,
      p_subtotal_fils: parsed.data.subtotalFils,
    });

    if (error) {
      console.error("[promo-validation] rpc failed:", error.message);
      return errorResponse("PROMO_CHECK_FAILED", 500);
    }

    const rows = promoValidationRowsSchema.safeParse(data);

    if (!rows.success || rows.data.length === 0) {
      console.error("[promo-validation] unexpected rpc payload");
      return errorResponse("PROMO_CHECK_FAILED", 500);
    }

    const result = mapPromoValidationRow(
      rows.data[0],
      parsed.data.subtotalFils,
    );

    return NextResponse.json(result, { status: result.ok ? 200 : 422 });
  } catch (cause) {
    console.error("[promo-validation] request failed:", cause);
    return errorResponse("PROMO_CHECK_FAILED", 500);
  }
}
