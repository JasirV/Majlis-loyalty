import { findCatalogProduct } from "@/lib/catalog/products";
import { CHECKOUT_MAX_LINE_QUANTITY } from "@/lib/validations/checkout";
import type { CheckoutRequest } from "@/lib/validations/checkout";

export interface PricedItem {
  readonly productId: string;
  readonly name: string;
  readonly quantity: number;
  readonly unitPriceFils: number;
  readonly lineTotalFils: number;
}

export type PricedCart =
  | {
      readonly ok: true;
      readonly items: readonly PricedItem[];
      readonly subtotalFils: number;
      readonly itemCount: number;
    }
  | { readonly ok: false; readonly message: string };

const INVALID_CART =
  "Your cart changed. Refresh the page and try again.";

/**
 * Price a cart from the server catalog. Browser prices are never used.
 * Unknown products, duplicate lines and bad quantities are refused.
 */
export function priceCart(items: CheckoutRequest["items"]): PricedCart {
  const seen = new Set<string>();
  const priced: PricedItem[] = [];
  let subtotalFils = 0;
  let itemCount = 0;

  for (const item of items) {
    if (seen.has(item.productId)) {
      return { ok: false, message: INVALID_CART };
    }
    seen.add(item.productId);

    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > CHECKOUT_MAX_LINE_QUANTITY
    ) {
      return { ok: false, message: INVALID_CART };
    }

    const product = findCatalogProduct(item.productId);

    if (!product) {
      return { ok: false, message: INVALID_CART };
    }

    const lineTotalFils = product.unitPriceFils * item.quantity;
    subtotalFils += lineTotalFils;
    itemCount += item.quantity;

    priced.push({
      productId: product.id,
      name: product.name,
      quantity: item.quantity,
      unitPriceFils: product.unitPriceFils,
      lineTotalFils,
    });
  }

  if (priced.length === 0 || subtotalFils <= 0) {
    return { ok: false, message: INVALID_CART };
  }

  return { ok: true, items: priced, subtotalFils, itemCount };
}
