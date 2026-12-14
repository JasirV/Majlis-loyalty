import type { CartLine, CartTotals } from "@/types/cart";
import type { Product } from "@/types/menu";

export const MIN_LINE_QUANTITY = 1;
export const MAX_LINE_QUANTITY = 10;

/** Keep a quantity inside the allowed range and on a whole number. */
export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) {
    return MIN_LINE_QUANTITY;
  }
  return Math.min(
    MAX_LINE_QUANTITY,
    Math.max(MIN_LINE_QUANTITY, Math.trunc(quantity)),
  );
}

export function findLine(
  lines: readonly CartLine[],
  productId: string,
): CartLine | undefined {
  return lines.find((line) => line.product.id === productId);
}

/** Add one unit of a product. Add the line when the product is new. */
export function addProduct(
  lines: readonly CartLine[],
  product: Product,
): CartLine[] {
  const existing = findLine(lines, product.id);

  if (!existing) {
    return [...lines, { product, quantity: 1 }];
  }

  return lines.map((line) =>
    line.product.id === product.id
      ? { product: line.product, quantity: clampQuantity(line.quantity + 1) }
      : line,
  );
}

/** Set the quantity of one line. A missing line stays out of the cart. */
export function setLineQuantity(
  lines: readonly CartLine[],
  productId: string,
  quantity: number,
): CartLine[] {
  return lines.map((line) =>
    line.product.id === productId
      ? { product: line.product, quantity: clampQuantity(quantity) }
      : line,
  );
}

export function removeProduct(
  lines: readonly CartLine[],
  productId: string,
): CartLine[] {
  return lines.filter((line) => line.product.id !== productId);
}

/** Build the cart lines for a set of product ids and quantities. */
export function buildLines(
  quantities: Readonly<Record<string, number>>,
  products: readonly Product[],
): CartLine[] {
  const lines: CartLine[] = [];

  for (const product of products) {
    const quantity = quantities[product.id];
    if (quantity === undefined) {
      continue;
    }
    lines.push({ product, quantity: clampQuantity(quantity) });
  }

  return lines;
}

/** Turn cart lines into a small record that is safe to store. */
export function toQuantityRecord(
  lines: readonly CartLine[],
): Record<string, number> {
  const record: Record<string, number> = {};

  for (const line of lines) {
    record[line.product.id] = line.quantity;
  }

  return record;
}

/**
 * Read cart lines from unknown stored data.
 * Unknown product ids and bad values are ignored.
 */
export function restoreLines(
  stored: unknown,
  products: readonly Product[],
): CartLine[] {
  if (typeof stored !== "object" || stored === null || Array.isArray(stored)) {
    return [];
  }

  const quantities: Record<string, number> = {};

  for (const product of products) {
    const value = (stored as Record<string, unknown>)[product.id];
    if (typeof value !== "number" || !Number.isFinite(value) || value < 1) {
      continue;
    }
    quantities[product.id] = value;
  }

  return buildLines(quantities, products);
}

/**
 * Calculate all cart money values. Prices stay in fils.
 * The discount can never be negative and never more than the subtotal.
 */
export function getCartTotals(
  lines: readonly CartLine[],
  discountFils = 0,
): CartTotals {
  let subtotalFils = 0;
  let itemCount = 0;

  for (const line of lines) {
    subtotalFils += line.product.unitPriceFils * line.quantity;
    itemCount += line.quantity;
  }

  const safeDiscount = Math.min(
    Math.max(0, Math.trunc(discountFils)),
    subtotalFils,
  );

  return {
    itemCount,
    subtotalFils,
    discountFils: safeDiscount,
    totalFils: subtotalFils - safeDiscount,
  };
}

/** Fils from a whole AED value. Handy for tests and fixtures. */
export function aedToFils(aed: number): number {
  return Math.round(aed * 100);
}
