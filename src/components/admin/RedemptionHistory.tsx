"use client";

import { EmptyState } from "@/components/ui/EmptyState";
import { useI18n } from "@/i18n/locale-context";
import { formatAed } from "@/lib/utils/money";
import { formatDateTime } from "@/lib/utils/datetime";
import type { AdminRedemption } from "@/types/admin";

export interface RedemptionHistoryProps {
  redemptions: readonly AdminRedemption[];
}

function shortId(value: string): string {
  return value.slice(0, 8).toUpperCase();
}

/** Redemption rows for one promo code. */
export function RedemptionHistory({ redemptions }: RedemptionHistoryProps) {
  const { t, locale } = useI18n();
  const copy = t.admin.history;

  if (redemptions.length === 0) {
    return (
      <EmptyState
        title={copy.emptyTitle}
        description={copy.emptyDescription}
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-card border border-border bg-surface shadow-card">
      <table className="w-full min-w-[36rem] border-collapse text-start text-sm">
        <caption className="sr-only">{copy.caption}</caption>
        <thead>
          <tr className="bg-background/60">
            {[copy.redeemed, copy.order, copy.customer, copy.discount].map(
              (heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="whitespace-nowrap px-4 py-3 text-start text-[0.6rem] font-medium uppercase tracking-[0.16em] text-muted"
                >
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {redemptions.map((redemption) => (
            <tr key={redemption.id} className="border-t border-border">
              <td className="whitespace-nowrap px-4 py-3 text-foreground">
                {formatDateTime(redemption.redeemedAt, locale)}
              </td>
              <td
                dir="ltr"
                className="whitespace-nowrap px-4 py-3 text-start font-mono text-xs text-muted"
              >
                #{shortId(redemption.orderId)}
              </td>
              <td
                dir="ltr"
                className="whitespace-nowrap px-4 py-3 text-start text-muted"
              >
                {redemption.customerId
                  ? `#${shortId(redemption.customerId)}`
                  : t.common.guest}
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <span dir="ltr" className="inline-block tabular-nums text-success">
                  − {formatAed(redemption.discountFils)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
