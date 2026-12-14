"use client";

import { AddProducts } from "@/components/checkout/AddProducts";
import { CartItemCard } from "@/components/checkout/CartItemCard";
import { EmptyCart } from "@/components/checkout/EmptyCart";
import { useCart } from "@/features/cart/cart-context";
import { DEMO_PRODUCTS } from "@/features/cart/menu";
import { useI18n } from "@/i18n/locale-context";

/** The order list. Cart actions come from the cart context. */
export function OrderItems() {
  const { t } = useI18n();
  const {
    lines,
    totals,
    isReady,
    addItem,
    incrementItem,
    decrementItem,
    removeItem,
  } = useCart();

  const missingProducts = DEMO_PRODUCTS.filter(
    (product) => !lines.some((line) => line.product.id === product.id),
  );

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
        <h2 id="order-heading" className="text-2xl font-medium text-foreground">
          {t.checkout.yourOrder}
        </h2>
        {isReady && totals.itemCount > 0 ? (
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            {t.common.items(totals.itemCount)}
          </p>
        ) : null}
      </div>

      {!isReady ? (
        <div aria-hidden="true" className="mt-6 space-y-4">
          <div className="h-28 animate-pulse rounded-card bg-surface" />
          <div className="h-28 animate-pulse rounded-card bg-surface" />
        </div>
      ) : null}

      {isReady && lines.length === 0 ? (
        <div className="mt-6">
          <EmptyCart
            onAddDemoItems={() =>
              DEMO_PRODUCTS.forEach((product) => addItem(product.id))
            }
          />
        </div>
      ) : null}

      {isReady && lines.length > 0 ? (
        <ul role="list" className="divide-y divide-border">
          {lines.map((line) => (
            <CartItemCard
              key={line.product.id}
              line={line}
              onIncrease={() => incrementItem(line.product.id)}
              onDecrease={() => decrementItem(line.product.id)}
              onRemove={() => removeItem(line.product.id)}
            />
          ))}
        </ul>
      ) : null}

      {isReady ? (
        <AddProducts products={missingProducts} onAdd={addItem} />
      ) : null}
    </div>
  );
}
