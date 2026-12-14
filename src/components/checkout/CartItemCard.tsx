"use client";

import Image from "next/image";

import { Price } from "@/components/ui/Price";
import { MAX_LINE_QUANTITY, MIN_LINE_QUANTITY } from "@/features/cart/cart";
import { useI18n } from "@/i18n/locale-context";
import { localizedProduct } from "@/lib/catalog/products";
import type { CartLine } from "@/types/cart";
import { QuantityStepper } from "./QuantityStepper";

export interface CartItemCardProps {
  line: CartLine;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
}

/** One product in the order list. The parent supplies the cart actions. */
export function CartItemCard({
  line,
  onIncrease,
  onDecrease,
  onRemove,
}: CartItemCardProps) {
  const { t, locale } = useI18n();
  const { product, quantity } = line;
  const text = localizedProduct(product, locale);
  const lineTotalFils = product.unitPriceFils * quantity;

  return (
    <li className="flex gap-4 py-6 sm:gap-6">
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-card bg-background sm:h-28 sm:w-28">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes="(min-width: 640px) 112px, 96px"
          className="object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold-strong">
              {text.category}
            </p>
            <h3 className="mt-1 truncate text-lg font-medium text-foreground">
              {text.name}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
              <Price amountFils={product.unitPriceFils} size="sm" tone="muted" />
              <span aria-hidden="true">·</span>
              <span>{t.checkout.each}</span>
            </p>
          </div>
          <Price
            amountFils={lineTotalFils}
            size="md"
            className="shrink-0 font-medium"
          />
        </div>

        <p className="mt-2 hidden text-sm leading-relaxed text-muted sm:line-clamp-2">
          {text.description}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-4 pt-4">
          <QuantityStepper
            quantity={quantity}
            itemLabel={text.name}
            onDecrease={onDecrease}
            onIncrease={onIncrease}
            canDecrease={quantity > MIN_LINE_QUANTITY}
            canIncrease={quantity < MAX_LINE_QUANTITY}
          />
          <button
            type="button"
            onClick={onRemove}
            aria-label={t.checkout.removeAria(text.name)}
            className="min-h-[2.75rem] text-xs uppercase tracking-[0.16em] text-muted underline decoration-border underline-offset-4 transition hover:text-danger"
          >
            {t.common.remove}
          </button>
        </div>
      </div>
    </li>
  );
}
