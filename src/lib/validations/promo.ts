import { z } from "zod";

/** Longest promo code we accept. */
export const PROMO_CODE_MAX_LENGTH = 64;

/** Metres of safety for the subtotal ceiling. */
const MAX_SUBTOTAL_FILS = 1_000_000_000;

export const promoFailureReasonSchema = z.enum([
  "INVALID_CODE",
  "EXPIRED",
  "INACTIVE",
  "NOT_STARTED",
  "USAGE_LIMIT_REACHED",
  "MIN_ORDER_NOT_MET",
  "INVALID_DISCOUNT_CONFIGURATION",
  "INVALID_SUBTOTAL",
  "INVALID_REQUEST",
  "PROMO_CHECK_FAILED",
]);

/**
 * Body of POST /api/promos/validate.
 * The code is trimmed and uppercased before it leaves the browser.
 */
export const promoValidationRequestSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Enter a promo code.")
    .max(PROMO_CODE_MAX_LENGTH, "That promo code is too long.")
    .transform((value) => value.toUpperCase()),
  subtotalFils: z
    .number()
    .int("Subtotal must be a whole number of fils.")
    .min(0, "Subtotal cannot be negative.")
    .max(MAX_SUBTOTAL_FILS, "Subtotal is too large."),
});

/** One row from public.validate_promo(). */
export const promoValidationRowSchema = z.object({
  is_valid: z.boolean(),
  reason: z.string(),
  promo_id: z.string().uuid().nullable(),
  promo_code: z.string().nullable(),
  discount_type: z.string().nullable(),
  discount_value: z.number().int().nullable(),
  min_order_fils: z.number().int().nullable(),
  max_discount_fils: z.number().int().nullable(),
  discount_fils: z.number().int(),
  total_fils: z.number().int(),
});

export const promoValidationRowsSchema = z.array(promoValidationRowSchema);

const promoSuccessResponseSchema = z.object({
  ok: z.literal(true),
  code: z.string().min(1),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.number().int().nonnegative(),
  discountFils: z.number().int().nonnegative(),
  subtotalFils: z.number().int().nonnegative(),
  totalFils: z.number().int().nonnegative(),
  minOrderFils: z.number().int().nonnegative(),
  maxDiscountFils: z.number().int().nonnegative().nullable(),
});

const promoErrorResponseSchema = z.object({
  ok: z.literal(false),
  reason: promoFailureReasonSchema,
  message: z.string().min(1),
  minOrderFils: z.number().int().nonnegative().optional(),
});

/** Response of POST /api/promos/validate. */
export const promoValidationResponseSchema = z.discriminatedUnion("ok", [
  promoSuccessResponseSchema,
  promoErrorResponseSchema,
]);

export type PromoValidationRequest = z.infer<typeof promoValidationRequestSchema>;
export type PromoValidationRow = z.infer<typeof promoValidationRowSchema>;
