"use client";

import { useMemo, type FormEvent } from "react";

import { OrderConfirmation } from "@/components/checkout/OrderConfirmation";
import { PromoCodeSection } from "@/components/checkout/PromoCodeSection";
import { Price } from "@/components/ui/Price";
import { getCartTotals } from "@/features/cart/cart";
import { useCart } from "@/features/cart/cart-context";
import { usePlaceOrder } from "@/features/checkout/use-place-order";
import { usePromoCode } from "@/features/promos/use-promo-code";
import { useI18n } from "@/i18n/locale-context";
import { checkoutErrorText } from "@/i18n/messages";

const CARD_CLASSES =
  "rounded-card border border-border bg-surface p-6 shadow-card sm:p-7";

const ROW_LABEL_CLASSES = "text-sm text-muted";
const ROW_VALUE_CLASSES = "text-sm font-medium text-foreground";

/** Order summary card with totals, promo code and the order button. */
export function OrderSummary() {
  const { t } = useI18n();
  const { lines, totals, isReady, clearCart } = useCart();
  const hasItems = isReady && totals.itemCount > 0;

  const promo = usePromoCode({
    subtotalFils: totals.subtotalFils,
    enabled: hasItems,
  });

  // The server gives the discount in fils. Cart totals clamp it to the subtotal.
  const summaryTotals = useMemo(
    () => getCartTotals(lines, promo.applied?.discountFils ?? 0),
    [lines, promo.applied],
  );

  const {
    placeOrder,
    isSubmitting,
    error: orderError,
    errorReason,
    order,
  } = usePlaceOrder();

  async function handlePlaceOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasItems || isSubmitting) {
      return;
    }

    const placed = await placeOrder({
      items: lines.map((line) => ({
        productId: line.product.id,
        quantity: line.quantity,
      })),
      promoCode: promo.applied?.code ?? null,
    });

    if (placed) {
      clearCart();
      promo.remove();
    }
  }

  if (order) {
    return <OrderConfirmation order={order} />;
  }

  if (!isReady) {
    return (
      <div className={`${CARD_CLASSES} lg:sticky lg:top-8`} aria-hidden="true">
        <div className="h-7 w-32 animate-pulse rounded bg-border/70" />
        <div className="mt-6 space-y-3">
          <div className="h-4 w-full animate-pulse rounded bg-border/60" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-border/60" />
        </div>
        <div className="mt-5 h-6 w-24 animate-pulse rounded bg-border/60" />
        <div className="mt-6 h-12 w-full animate-pulse rounded-full bg-border/60" />
      </div>
    );
  }

  return (
    <div className={`${CARD_CLASSES} lg:sticky lg:top-8`}>
      <h2 id="summary-heading" className="text-2xl font-medium text-foreground">
        {t.checkout.summaryTitle}
      </h2>

      <div className="mt-6 space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <p className={ROW_LABEL_CLASSES}>
            {t.checkout.subtotal}
            {hasItems ? (
              <span className="ms-1 text-muted/70">
                ({t.common.items(totals.itemCount)})
              </span>
            ) : null}
          </p>
          <Price amountFils={totals.subtotalFils} className={ROW_VALUE_CLASSES} />
        </div>

        <PromoCodeSection
          status={promo.status}
          code={promo.input}
          applied={promo.applied}
          error={promo.error}
          isRefreshing={promo.isRefreshing}
          disabled={!hasItems}
          onCodeChange={promo.setInput}
          onApply={promo.apply}
          onRemove={promo.remove}
        />

        <div className="flex items-baseline justify-between gap-4">
          <p className={ROW_LABEL_CLASSES}>{t.checkout.discount}</p>
          {summaryTotals.discountFils > 0 ? (
            <p className="flex items-baseline gap-1">
              <span aria-hidden="true" className="text-sm text-success">
                −
              </span>
              <Price
                amountFils={summaryTotals.discountFils}
                tone="success"
                className={ROW_VALUE_CLASSES}
              />
            </p>
          ) : (
            <Price amountFils={0} tone="muted" className={ROW_VALUE_CLASSES} />
          )}
        </div>
      </div>

      <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-border pt-5">
        <p className="text-xs uppercase tracking-[0.22em] text-muted">
          {t.checkout.total}
        </p>
        <Price amountFils={summaryTotals.totalFils} size="lg" />
      </div>

      <form onSubmit={handlePlaceOrder} className="mt-6">
        <button
          type="submit"
          disabled={!hasItems || isSubmitting}
          aria-busy={isSubmitting}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:bg-gold-strong disabled:cursor-not-allowed disabled:bg-muted/25 disabled:text-muted"
        >
          {isSubmitting ? (
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white"
            />
          ) : null}
          {isSubmitting ? t.checkout.placingOrder : t.checkout.placeOrder}
        </button>
      </form>

      {orderError ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-xs leading-relaxed text-danger"
        >
          {checkoutErrorText(t, errorReason ?? "CHECKOUT_FAILED")}
        </p>
      ) : (
        <p className="mt-3 min-h-[1.25rem] text-center text-xs leading-relaxed text-muted">
          {hasItems ? "" : t.checkout.addItemHint}
        </p>
      )}

      <p className="mt-4 border-t border-border pt-4 text-center text-[0.65rem] uppercase tracking-[0.18em] text-muted">
        {t.checkout.pricesNote}
      </p>

      <span role="status" className="sr-only">
        {isSubmitting ? t.checkout.placingStatus : ""}
      </span>
    </div>
  );
}
