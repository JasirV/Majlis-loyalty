"use client";

import { Badge } from "@/components/ui/Badge";
import { useI18n } from "@/i18n/locale-context";
import { PROMO_STATUS_TONES } from "@/lib/promos/status";
import type { PromoUsageStatus } from "@/types/admin";

export interface PromoStatusBadgeProps {
  status: PromoUsageStatus;
}

export function PromoStatusBadge({ status }: PromoStatusBadgeProps) {
  const { t } = useI18n();

  return (
    <Badge tone={PROMO_STATUS_TONES[status]}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {t.admin.status[status]}
    </Badge>
  );
}
