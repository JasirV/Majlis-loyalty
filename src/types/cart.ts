import type { Product } from "./menu";

/** One product in the cart, with its quantity. */
export interface CartLine {
  readonly product: Product;
  readonly quantity: number;
}

/** Money values for the whole cart. All values are in fils. */
export interface CartTotals {
  readonly itemCount: number;
  readonly subtotalFils: number;
  readonly discountFils: number;
  readonly totalFils: number;
}
