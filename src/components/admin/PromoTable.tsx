"use client";

import Link from "next/link";

import { PromoStatusAction } from "@/components/admin/PromoStatusAction";
import { PromoStatusBadge } from "@/components/admin/PromoStatusBadge";
import { useI18n } from "@/i18n/locale-context";
import { formatAed } from "@/lib/utils/money";
import { formatDateTime } from "@/lib/utils/datetime";
import type { AdminPromoWithStatus } from "@/types/admin";

const ACTION_LINK_CLASSES =
  "inline-flex min-h-9 items-center text-[0.65rem] font-medium uppercase tracking-[0.14em] text-muted underline decoration-border underline-offset-4 transition hover:text-foreground";

export interface PromoTableProps {
  promos: readonly AdminPromoWithStatus[];
  caption?: string;
}

/** Promo list. Stacks as cards on small screens, table on larger screens. */
export function PromoTable({ promos, caption }: PromoTableProps) {
  const { t, locale } = useI18n();
  const copy = t.admin.table;

  function discountText(promo: AdminPromoWithStatus): string {
    return promo.discountType === "percentage"
      ? t.promo.percentOff(promo.discountValue)
      : t.promo.amountOff(formatAed(promo.discountValue));
  }

  return (
    <>
      {/* Cards on small screens */}
      <ul role="list" className="space-y-3 sm:hidden">
        {promos.map((promo) => (
          <li
            key={promo.id}
            className="rounded-card border border-border bg-surface p-4 shadow-card"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <Link
                href={`/admin/promos/${promo.id}`}
                dir="ltr"
                className="font-medium tracking-[0.08em] text-foreground transition hover:text-gold-strong"
              >
                {promo.code}
              </Link>
              <PromoStatusBadge status={promo.status} />
            </div>

            <p className="mt-1 text-xs text-muted">
              {copy.starts(formatDateTime(promo.startsAt, locale))}
            </p>

            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{copy.discount}</dt>
                <dd className="text-foreground">{discountText(promo)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{copy.used}</dt>
                <dd className="text-foreground">
                  {copy.usedTimes(promo.usedCount)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{copy.maxUses}</dt>
                <dd dir="ltr" className="tabular-nums text-foreground">
                  {copy.usageOf(promo.usedCount, promo.maxUses)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted">{copy.expires}</dt>
                <dd className="text-foreground">
                  {promo.expiresAt
                    ? formatDateTime(promo.expiresAt, locale)
                    : copy.noEndDate}
                </dd>
              </div>
            </dl>

            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-3">
              <Link
                href={`/admin/promos/${promo.id}`}
                className={ACTION_LINK_CLASSES}
              >
                {t.common.details}
              </Link>
              <Link
                href={`/admin/promos/${promo.id}/edit`}
                className={ACTION_LINK_CLASSES}
              >
                {t.common.edit}
              </Link>
              <PromoStatusAction
                promoId={promo.id}
                code={promo.code}
                isActive={promo.isActive}
              />
            </div>
          </li>
        ))}
      </ul>

      {/* Table on larger screens */}
      <div className="hidden overflow-x-auto rounded-card border border-border bg-surface shadow-card sm:block">
        <table className="w-full min-w-[56rem] border-collapse text-start text-sm">
          <caption className="sr-only">{caption ?? copy.caption}</caption>
          <thead>
            <tr className="bg-background/60">
              {[
                copy.code,
                copy.discount,
                copy.used,
                copy.maxUses,
                copy.expires,
                copy.status,
                copy.actions,
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="whitespace-nowrap px-4 py-3 text-start text-[0.6rem] font-medium uppercase tracking-[0.16em] text-muted"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {promos.map((promo) => (
              <tr key={promo.id} className="border-t border-border align-middle">
                <td className="px-4 py-4">
                  <Link
                    href={`/admin/promos/${promo.id}`}
                    dir="ltr"
                    className="inline-block font-medium tracking-[0.08em] text-foreground transition hover:text-gold-strong"
                  >
                    {promo.code}
                  </Link>
                  <p className="mt-1 whitespace-nowrap text-xs text-muted">
                    {copy.starts(formatDateTime(promo.startsAt, locale))}
                  </p>
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-foreground">
                  {discountText(promo)}
                </td>
                <td className="px-4 py-4 text-muted">
                  <span className="block whitespace-nowrap">
                    {copy.usedTimes(promo.usedCount)}
                  </span>
                </td>
                <td
                  dir="ltr"
                  className="whitespace-nowrap px-4 py-4 text-start tabular-nums text-foreground"
                >
                  {copy.usageOf(promo.usedCount, promo.maxUses)}
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-muted">
                  {promo.expiresAt
                    ? formatDateTime(promo.expiresAt, locale)
                    : copy.noEndDate}
                </td>
                <td className="px-4 py-4">
                  <PromoStatusBadge status={promo.status} />
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/admin/promos/${promo.id}`}
                      className={ACTION_LINK_CLASSES}
                    >
                      {t.common.details}
                    </Link>
                    <Link
                      href={`/admin/promos/${promo.id}/edit`}
                      className={ACTION_LINK_CLASSES}
                    >
                      {t.common.edit}
                    </Link>
                    <PromoStatusAction
                      promoId={promo.id}
                      code={promo.code}
                      isActive={promo.isActive}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}