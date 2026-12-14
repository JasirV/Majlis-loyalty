import type { BadgeTone } from "@/components/ui/Badge";
import type { AdminPromo, PromoUsageStatus } from "@/types/admin";

/** Colour for each status pill. The label comes from the dictionary. */
export const PROMO_STATUS_TONES: Record<PromoUsageStatus, BadgeTone> = {
  active: "success",
  scheduled: "gold",
  expired: "danger",
  inactive: "muted",
  exhausted: "danger",
};

/** Status icons are a dot, so nothing needs a direction change. */

/**
 * Work out the status from the stored fields.
 * Expiry wins over everything. A used up code shows as exhausted.
 */
export function getPromoUsageStatus(
  promo: Pick<
    AdminPromo,
    "isActive" | "startsAt" | "expiresAt" | "maxUses" | "usedCount"
  >,
  now: Date = new Date(),
): PromoUsageStatus {
  const nowMs = now.getTime();
  const startsMs = new Date(promo.startsAt).getTime();
  const expiresMs = promo.expiresAt ? new Date(promo.expiresAt).getTime() : null;

  if (expiresMs !== null && Number.isFinite(expiresMs) && expiresMs <= nowMs) {
    return "expired";
  }

  if (!promo.isActive) {
    return "inactive";
  }

  if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
    return "exhausted";
  }

  if (Number.isFinite(startsMs) && startsMs > nowMs) {
    return "scheduled";
  }

  return "active";
}
