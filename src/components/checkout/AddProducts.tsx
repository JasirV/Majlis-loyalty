"use client";

import { Price } from "@/components/ui/Price";
import { useI18n } from "@/i18n/locale-context";
import { localizedProduct } from "@/lib/catalog/products";
import type { Product } from "@/types/menu";

export interface AddProductsProps {
  products: readonly Product[];
  onAdd: (productId: string) => void;
}

/** Products that are not in the cart yet, with a quick add button. */
export function AddProducts({ products, onAdd }: AddProductsProps) {
  const { t, locale } = useI18n();

  if (products.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="add-products-heading" className="mt-8">
      <h2
        id="add-products-heading"
        className="text-xs uppercase tracking-[0.22em] text-muted"
      >
        {t.checkout.addHeading}
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {products.map((product) => {
          const text = localizedProduct(product, locale);

          return (
            <li
              key={product.id}
              className="flex items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3 shadow-card"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {text.name}
                </p>
                <Price amountFils={product.unitPriceFils} size="sm" tone="muted" />
              </div>
              <button
                type="button"
                onClick={() => onAdd(product.id)}
                aria-label={t.checkout.addAria(text.name)}
                className="inline-flex min-h-[2.75rem] shrink-0 items-center justify-center rounded-full border border-gold px-4 text-xs font-medium uppercase tracking-[0.16em] text-gold-strong transition hover:bg-gold hover:text-white"
              >
                {t.checkout.add}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
