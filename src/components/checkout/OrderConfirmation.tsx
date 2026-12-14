"use client";

import Link from "next/link";

import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Price } from "@/components/ui/Price";
import { useI18n } from "@/i18n/locale-context";
import { formatDateTime } from "@/lib/utils/datetime";
import type { OrderStatus, PlacedOrder } from "@/types/order";

const STATUS_TONES: Record<OrderStatus, BadgeTone> = {
  pending: "gold",
  paid: "success",
  cancelled: "danger",
};

export interface OrderConfirmationProps {
  order: PlacedOrder;
}

/** Success panel with the order reference and totals from the database. */
export function OrderConfirmation({ order }: OrderConfirmationProps) {
  const { t, locale } = useI18n();
  const copy = t.checkout.confirmation;

  return (
    <div className="rounded-card border border-gold/50 bg-surface p-6 shadow-card sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold-strong">
            {copy.eyebrow}
          </p>
          <h2
            dir="ltr"
            className="mt-2 font-heading text-2xl font-medium text-foreground"
          >
            {order.reference}
          </h2>
        </div>
        <Badge tone={STATUS_TONES[order.status]}>
          {t.checkout.status[order.status]}
        </Badge>
      </div>

      <dl className="mt-6 space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-sm text-muted">{copy.subtotal}</dt>
          <dd>
            <Price
              amountFils={order.subtotalFils}
              className="text-sm text-foreground"
            />
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-sm text-muted">{copy.promoCode}</dt>
          <dd
            dir={order.promoCode ? "ltr" : undefined}
            className="text-sm font-medium tracking-[0.08em] text-foreground"
          >
            {order.promoCode ?? t.common.none}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-sm text-muted">{copy.discount}</dt>
          <dd className="flex items-baseline gap-1">
            {order.discountFils > 0 ? (
              <>
                <span aria-hidden="true" className="text-sm text-success">
                  −
                </span>
                <Price
                  amountFils={order.discountFils}
                  tone="success"
                  className="text-sm"
                />
              </>
            ) : (
              <Price amountFils={0} tone="muted" className="text-sm" />
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-border pt-5">
        <p className="text-xs uppercase tracking-[0.22em] text-muted">
          {copy.finalAmount}
        </p>
        <Price amountFils={order.totalFils} size="lg" />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        {copy.placedAt(formatDateTime(order.createdAt, locale))}
      </p>

      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border px-6 text-xs font-medium uppercase tracking-[0.18em] text-foreground transition hover:border-gold hover:text-gold-strong"
      >
        {copy.backToStore}
      </Link>
    </div>
  );
}
