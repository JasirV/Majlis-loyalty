import { z } from "zod";

/** Largest quantity for one line, same as the cart UI. */
export const CHECKOUT_MAX_LINE_QUANTITY = 10;

/** Longest accepted idempotency key. */
export const IDEMPOTENCY_KEY_MAX_LENGTH = 100;

export const checkoutItemSchema = z.object({
  productId: z.string().trim().min(1).max(64),
  quantity: z
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1.")
    .max(CHECKOUT_MAX_LINE_QUANTITY, "Quantity is too large."),
});

/**
 * Body of POST /api/checkout.
 * The browser sends product ids and quantities only. It never sends prices.
 */
export const checkoutRequestSchema = z.object({
  items: z
    .array(checkoutItemSchema)
    .min(1, "Your cart is empty.")
    .max(20, "There are too many lines in this order."),
  promoCode: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim().length > 0
        ? value.trim().toUpperCase()
        : null,
    z.string().max(64).nullable(),
  ),
  idempotencyKey: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9_-]{8,100}$/,
      "The idempotency key is not valid.",
    ),
});

/** One row from public.complete_checkout(). */
export const checkoutResultRowSchema = z.object({
  order_id: z.string().uuid(),
  promo_id: z.string().uuid().nullable(),
  promo_code: z.string().nullable(),
  subtotal_fils: z.number().int().nonnegative(),
  discount_fils: z.number().int().nonnegative(),
  total_fils: z.number().int().nonnegative(),
  status: z.enum(["pending", "paid", "cancelled"]),
  created_at: z.string(),
  is_replay: z.boolean(),
});

export const checkoutResultRowsSchema = z.array(checkoutResultRowSchema);

const checkoutOrderSchema = z.object({
  id: z.string().uuid(),
  reference: z.string().min(1),
  status: z.enum(["pending", "paid", "cancelled"]),
  subtotalFils: z.number().int().nonnegative(),
  discountFils: z.number().int().nonnegative(),
  totalFils: z.number().int().nonnegative(),
  promoCode: z.string().nullable(),
  createdAt: z.string(),
});

export const checkoutSuccessResponseSchema = z.object({
  ok: z.literal(true),
  order: checkoutOrderSchema,
  isReplay: z.boolean(),
});

export const checkoutErrorResponseSchema = z.object({
  ok: z.literal(false),
  reason: z.string().min(1),
  message: z.string().min(1),
});

/** Response of POST /api/checkout. */
export const checkoutResponseSchema = z.discriminatedUnion("ok", [
  checkoutSuccessResponseSchema,
  checkoutErrorResponseSchema,
]);

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;
export type CheckoutResultRow = z.infer<typeof checkoutResultRowSchema>;
export type CheckoutSuccessResponse = z.infer<
  typeof checkoutSuccessResponseSchema
>;
export type CheckoutErrorResponse = z.infer<typeof checkoutErrorResponseSchema>;
export type CheckoutResponse = z.infer<typeof checkoutResponseSchema>;
