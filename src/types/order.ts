export type OrderStatus = "pending" | "paid" | "cancelled";

/** A placed order, ready for the confirmation panel. */
export interface PlacedOrder {
  readonly id: string;
  readonly reference: string;
  readonly status: OrderStatus;
  readonly subtotalFils: number;
  readonly discountFils: number;
  readonly totalFils: number;
  readonly promoCode: string | null;
  readonly createdAt: string;
}

export interface PlaceOrderInput {
  readonly items: readonly { productId: string; quantity: number }[];
  readonly promoCode: string | null;
}

export type PlaceOrderState = "idle" | "submitting" | "error";
