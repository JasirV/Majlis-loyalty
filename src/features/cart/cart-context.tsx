"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import {
  addProduct,
  buildLines,
  getCartTotals,
  removeProduct,
  restoreLines,
  setLineQuantity,
  toQuantityRecord,
} from "./cart";
import { DEFAULT_CART_QUANTITIES, DEMO_PRODUCTS, PRODUCT_BY_ID } from "./menu";
import type { CartLine, CartTotals } from "@/types/cart";

const STORAGE_KEY = "majlis.cart.v1";

interface CartState {
  readonly lines: readonly CartLine[];
}

type CartAction =
  | { readonly type: "hydrate"; readonly lines: readonly CartLine[] }
  | { readonly type: "add"; readonly productId: string }
  | { readonly type: "increment"; readonly productId: string }
  | { readonly type: "decrement"; readonly productId: string }
  | {
      readonly type: "setQuantity";
      readonly productId: string;
      readonly quantity: number;
    }
  | { readonly type: "remove"; readonly productId: string }
  | { readonly type: "clear" };

function createInitialState(): CartState {
  return { lines: buildLines(DEFAULT_CART_QUANTITIES, DEMO_PRODUCTS) };
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "hydrate":
      return { lines: action.lines };

    case "add": {
      const product = PRODUCT_BY_ID.get(action.productId);
      if (!product) {
        return state;
      }
      return { lines: addProduct(state.lines, product) };
    }

    case "increment":
    case "decrement": {
      const line = state.lines.find(
        (item) => item.product.id === action.productId,
      );
      if (!line) {
        return state;
      }
      const delta = action.type === "increment" ? 1 : -1;
      return {
        lines: setLineQuantity(
          state.lines,
          action.productId,
          line.quantity + delta,
        ),
      };
    }

    case "setQuantity":
      return {
        lines: setLineQuantity(
          state.lines,
          action.productId,
          action.quantity,
        ),
      };

    case "remove":
      return { lines: removeProduct(state.lines, action.productId) };

    case "clear":
      return { lines: [] };

    default:
      return state;
  }
}

export interface CartContextValue {
  readonly lines: readonly CartLine[];
  readonly totals: CartTotals;
  /** False until the saved cart is read from the browser. */
  readonly isReady: boolean;
  addItem: (productId: string) => void;
  incrementItem: (productId: string) => void;
  decrementItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, createInitialState);
  const [isReady, setIsReady] = useState(false);

  // Read the saved cart once, after mount.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        dispatch({
          type: "hydrate",
          lines: restoreLines(JSON.parse(stored), DEMO_PRODUCTS),
        });
      }
    } catch {
      // A broken or blocked storage must not break checkout.
    } finally {
      setIsReady(true);
    }
  }, []);

  // Save on every change, after the first read.
  useEffect(() => {
    if (!isReady) {
      return;
    }
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(toQuantityRecord(state.lines)),
      );
    } catch {
      // Storage can be full or blocked. The cart still works in memory.
    }
  }, [state.lines, isReady]);

  const totals = useMemo(() => getCartTotals(state.lines), [state.lines]);

  const addItem = useCallback((productId: string) => {
    dispatch({ type: "add", productId });
  }, []);

  const incrementItem = useCallback((productId: string) => {
    dispatch({ type: "increment", productId });
  }, []);

  const decrementItem = useCallback((productId: string) => {
    dispatch({ type: "decrement", productId });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    dispatch({ type: "setQuantity", productId, quantity });
  }, []);

  const removeItem = useCallback((productId: string) => {
    dispatch({ type: "remove", productId });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "clear" });
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines: state.lines,
      totals,
      isReady,
      addItem,
      incrementItem,
      decrementItem,
      setQuantity,
      removeItem,
      clearCart,
    }),
    [
      state.lines,
      totals,
      isReady,
      addItem,
      incrementItem,
      decrementItem,
      setQuantity,
      removeItem,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (context === null) {
    throw new Error("useCart must be used inside CartProvider.");
  }

  return context;
}
