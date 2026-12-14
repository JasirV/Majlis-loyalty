import { z } from "zod";

import type { AdminPromo, AdminRedemption } from "@/types/admin";

/** One row from public.promos, as PostgREST returns it. */
export const adminPromoRowSchema = z.object({
  id: z.string().uuid(),
  code: z.string(),
  discount_type: z.enum(["percentage", "fixed"]),
  discount_value: z.number().int(),
  min_order_fils: z.number().int(),
  max_discount_fils: z.number().int().nullable(),
  max_uses: z.number().int().nullable(),
  used_count: z.number().int(),
  starts_at: z.string(),
  expires_at: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.string(),
});

export const adminPromoRowsSchema = z.array(adminPromoRowSchema);

/** One row from public.promo_redemptions. */
export const adminRedemptionRowSchema = z.object({
  id: z.string().uuid(),
  discount_fils: z.number().int(),
  redeemed_at: z.string(),
  order_id: z.string().uuid(),
  customer_id: z.string().uuid().nullable(),
});

export const adminRedemptionRowsSchema = z.array(adminRedemptionRowSchema);

export function mapAdminPromo(
  row: z.infer<typeof adminPromoRowSchema>,
): AdminPromo {
  return {
    id: row.id,
    code: row.code,
    discountType: row.discount_type,
    discountValue: row.discount_value,
    minOrderFils: row.min_order_fils,
    maxDiscountFils: row.max_discount_fils,
    maxUses: row.max_uses,
    usedCount: row.used_count,
    startsAt: row.starts_at,
    expiresAt: row.expires_at,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

export function mapAdminRedemption(
  row: z.infer<typeof adminRedemptionRowSchema>,
): AdminRedemption {
  return {
    id: row.id,
    discountFils: row.discount_fils,
    redeemedAt: row.redeemed_at,
    orderId: row.order_id,
    customerId: row.customer_id,
  };
}
