"use client";

import { useCallback, useRef, useState } from "react";

import { requestCheckout } from "./place-order";
import type {
  PlacedOrder,
  PlaceOrderInput,
  PlaceOrderState,
} from "@/types/order";

const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9_-]{8,100}$/;

/** A random key for one checkout attempt. */
function createIdempotencyKey(): string {
  const cryptoApi =
    typeof globalThis === "undefined" ? undefined : globalThis.crypto;

  if (cryptoApi && typeof cryptoApi.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }

  if (cryptoApi && typeof cryptoApi.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    cryptoApi.getRandomValues(bytes);
    return Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
  }

  const fallback = `k${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 12)}`;

  return IDEMPOTENCY_KEY_PATTERN.test(fallback) ? fallback : `k${Date.now()}`;
}

export interface UsePlaceOrderResult {
  readonly isSubmitting: boolean;
  readonly error: string | null;
  readonly errorReason: string | null;
  readonly order: PlacedOrder | null;
  placeOrder: (input: PlaceOrderInput) => Promise<PlacedOrder | null>;
  reset: () => void;
}

/**
 * Place one order. The same idempotency key is reused until the order
 * succeeds, so a double click or a retry cannot create a second order.
 */
export function usePlaceOrder(): UsePlaceOrderResult {
  const [state, setState] = useState<PlaceOrderState>("idle");
  const [order, setOrder] = useState<PlacedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorReason, setErrorReason] = useState<string | null>(null);

  const keyRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<PlacedOrder | null> => {
      if (inFlightRef.current) {
        return null;
      }

      inFlightRef.current = true;
      setState("submitting");
      setError(null);
      setErrorReason(null);

      const key = keyRef.current ?? createIdempotencyKey();
      keyRef.current = key;

      try {
        const result = await requestCheckout(input, key);

        if (!result.ok) {
          setError(result.message);
          setErrorReason(result.reason);
          setState("error");
          return null;
        }

        // The order is in the database. A new attempt needs a new key.
        keyRef.current = null;
        setOrder(result.order);
        setState("idle");
        return result.order;
      } finally {
        inFlightRef.current = false;
      }
    },
    [],
  );

  const reset = useCallback(() => {
    keyRef.current = null;
    setOrder(null);
    setError(null);
    setErrorReason(null);
    setState("idle");
  }, []);

  return {
    isSubmitting: state === "submitting",
    error,
    errorReason,
    order,
    placeOrder,
    reset,
  };
}
