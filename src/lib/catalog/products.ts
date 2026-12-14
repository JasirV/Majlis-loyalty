import type { Locale } from "@/i18n/config";
import type { LocalizedProductText, Product } from "@/types/menu";

/**
 * The product catalog. Prices live here and nowhere else.
 * The checkout API reads this file, so the browser can never set a price.
 */
export const CATALOG_PRODUCTS: readonly Product[] = [
  {
    id: "cappuccino",
    name: "Cappuccino",
    nameAr: "كابتشينو",
    description:
      "Double espresso, steamed milk and a light foam crown. Served in a warm white cup.",
    descriptionAr:
      "إسبريسو مزدوج مع حليب مبخّر ورغوة خفيفة. يقدّم في فنجان أبيض دافئ.",
    category: "Coffee",
    categoryAr: "قهوة",
    unitPriceFils: 1500,
    image: "/products/cappuccino.jpg",
    imageAlt: "Cappuccino in a white cup on a saucer",
  },
  {
    id: "latte",
    name: "Latte",
    nameAr: "لاتيه",
    description:
      "Velvety milk, a smooth espresso base and delicate latte art on top.",
    descriptionAr:
      "حليب ناعم مع إسبريسو متوازن ورسمة لاتيه دقيقة على السطح.",
    category: "Coffee",
    categoryAr: "قهوة",
    unitPriceFils: 1800,
    image: "/products/latte.jpg",
    imageAlt: "Latte in a glass cup with latte art",
  },
  {
    id: "chocolate-brownie",
    name: "Chocolate Brownie",
    nameAr: "براوني الشوكولاتة",
    description:
      "Rich dark chocolate brownie with a fudgy centre and a light cocoa dust.",
    descriptionAr:
      "براوني غني بالشوكولاتة الداكنة، طري من الداخل مع رشة كاكاو خفيفة.",
    category: "Dessert",
    categoryAr: "حلوى",
    unitPriceFils: 2000,
    image: "/products/chocolate-brownie.jpg",
    imageAlt: "Chocolate brownie on a small white plate",
  },
];

export const CATALOG_BY_ID: ReadonlyMap<string, Product> = new Map(
  CATALOG_PRODUCTS.map((product) => [product.id, product]),
);

export function findCatalogProduct(productId: string): Product | undefined {
  return CATALOG_BY_ID.get(productId);
}

/** Name, category and description in the chosen language. */
export function localizedProduct(
  product: Product,
  locale: Locale,
): LocalizedProductText {
  if (locale === "ar") {
    return {
      name: product.nameAr,
      description: product.descriptionAr,
      category: product.categoryAr,
    };
  }

  return {
    name: product.name,
    description: product.description,
    category: product.category,
  };
}
