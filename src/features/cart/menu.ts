import type { Product } from "@/types/menu";
import { CATALOG_PRODUCTS, CATALOG_BY_ID } from "@/lib/catalog/products";

/**
 * Demo menu for the checkout. The products and prices come from the shared
 * catalog, so the shop window and the server always agree.
 */
export const DEMO_PRODUCTS: readonly Product[] = CATALOG_PRODUCTS;

export const PRODUCT_BY_ID: ReadonlyMap<string, Product> = CATALOG_BY_ID;

/** Cart contents on a first visit. */
export const DEFAULT_CART_QUANTITIES: Readonly<Record<string, number>> = {
  cappuccino: 1,
  latte: 2,
};
