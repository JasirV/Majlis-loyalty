import {
  adminPromoRowSchema,
  adminPromoRowsSchema,
  adminRedemptionRowsSchema,
  mapAdminPromo,
  mapAdminRedemption,
} from "@/lib/promos/admin-row";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AdminPromo,
  AdminPromoWithStatus,
  AdminRedemption,
  DashboardStats,
} from "@/types/admin";
import { getPromoUsageStatus } from "@/lib/promos/status";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A safe error for the admin UI. The real cause is only logged. */
export class AdminDataError extends Error {
  constructor(message = "We could not load this data. Try again.") {
    super(message);
    this.name = "AdminDataError";
  }
}

function fail(context: string, cause: unknown): never {
  console.error(`[admin-data] ${context}:`, cause);
  throw new AdminDataError();
}

export function isPromoId(value: string): boolean {
  return UUID_PATTERN.test(value);
}

function withStatus(promo: AdminPromo): AdminPromoWithStatus {
  return { ...promo, status: getPromoUsageStatus(promo) };
}

/** Counts for the dashboard cards. */
export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = createSupabaseServerClient();
  const now = new Date().toISOString();

  const [total, active, redemptions, expired] = await Promise.all([
    supabase.from("promos").select("id", { count: "exact", head: true }),
    supabase
      .from("promos")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true)
      .lte("starts_at", now)
      .or(`expires_at.is.null,expires_at.gt.${now}`),
    supabase
      .from("promo_redemptions")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("promos")
      .select("id", { count: "exact", head: true })
      .not("expires_at", "is", null)
      .lte("expires_at", now),
  ]);

  const firstError =
    total.error ?? active.error ?? redemptions.error ?? expired.error;

  if (firstError) {
    fail("dashboard counts", firstError.message);
  }

  return {
    totalPromos: total.count ?? 0,
    activePromos: active.count ?? 0,
    totalRedemptions: redemptions.count ?? 0,
    expiredPromos: expired.count ?? 0,
  };
}

/** All promo codes, newest first. */
export async function listPromos(limit = 100): Promise<AdminPromoWithStatus[]> {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase
    .from("promos")
    .select(
      "id, code, discount_type, discount_value, min_order_fils, max_discount_fils, max_uses, used_count, starts_at, expires_at, is_active, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    fail("promo list", error.message);
  }

  const rows = adminPromoRowsSchema.safeParse(data);

  if (!rows.success) {
    fail("promo list shape", rows.error.message);
  }

  return rows.data.map(mapAdminPromo).map(withStatus);
}

/** The newest promo codes, for the dashboard. */
export async function listRecentPromos(
  limit = 5,
): Promise<AdminPromoWithStatus[]> {
  const promos = await listPromos(limit);

  return promos;
}

/** One promo code, or null when it does not exist. */
export async function getPromo(id: string): Promise<AdminPromoWithStatus | null> {
  if (!isPromoId(id)) {
    return null;
  }

  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase
    .from("promos")
    .select(
      "id, code, discount_type, discount_value, min_order_fils, max_discount_fils, max_uses, used_count, starts_at, expires_at, is_active, created_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    fail("promo by id", error.message);
  }

  if (!data) {
    return null;
  }

  const row = adminPromoRowSchema.safeParse(data);

  if (!row.success) {
    fail("promo row shape", row.error.message);
  }

  return withStatus(mapAdminPromo(row.data));
}

/** Redemptions for one promo, newest first. */
export async function listRedemptions(
  promoId: string,
  limit = 50,
): Promise<AdminRedemption[]> {
  if (!isPromoId(promoId)) {
    return [];
  }

  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase
    .from("promo_redemptions")
    .select("id, discount_fils, redeemed_at, order_id, customer_id")
    .eq("promo_id", promoId)
    .order("redeemed_at", { ascending: false })
    .limit(limit);

  if (error) {
    fail("redemption list", error.message);
  }

  const rows = adminRedemptionRowsSchema.safeParse(data);

  if (!rows.success) {
    fail("redemption list shape", rows.error.message);
  }

  return rows.data.map(mapAdminRedemption);
}
