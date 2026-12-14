/**
 * A product that can be added to the cart.
 * Prices are stored in fils (1 AED = 100 fils) to avoid rounding errors.
 * Both languages carry their own name, category and description.
 */
export interface Product {
  readonly id: string;
  readonly name: string;
  readonly nameAr: string;
  readonly description: string;
  readonly descriptionAr: string;
  readonly category: string;
  readonly categoryAr: string;
  readonly unitPriceFils: number;
  readonly image: string;
  readonly imageAlt: string;
}

/** The product text for one language. */
export interface LocalizedProductText {
  readonly name: string;
  readonly description: string;
  readonly category: string;
}
