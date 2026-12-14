"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getPromoFailureMessage } from "@/lib/promos/messages";
import { normalizePromoCode } from "@/lib/promos/normalize";
import type {
  AppliedPromo,
  PromoError,
  PromoStatus,
  PromoSuccessResponse,
} from "@/types/promo";
import { requestPromoValidation } from "./validate-promo";

export interface UsePromoCodeOptions {
  subtotalFils: number;
  /** False while the cart is loading, empty or broken. */
  enabled: boolean;
}

export interface UsePromoCodeResult {
  status: PromoStatus;
  input: string;
  applied: AppliedPromo | null;
  error: PromoError | null;
  /** True while an applied code is checked again for a new subtotal. */
  isRefreshing: boolean;
  setInput: (value: string) => void;
  apply: () => void;
  remove: () => void;
}

type RunMode = "apply" | "refresh";

function toApplied(response: PromoSuccessResponse): AppliedPromo {
  return {
    code: response.code,
    discountType: response.discountType,
    discountValue: response.discountValue,
    discountFils: response.discountFils,
    subtotalFils: response.subtotalFils,
    totalFils: response.totalFils,
    minOrderFils: response.minOrderFils,
    maxDiscountFils: response.maxDiscountFils,
  };
}

/**
 * Promo code state for the checkout summary.
 * The server does all discount maths. This hook only keeps the UI state.
 */
export function usePromoCode({
  subtotalFils,
  enabled,
}: UsePromoCodeOptions): UsePromoCodeResult {
  const [input, setInputState] = useState("");
  const [status, setStatus] = useState<PromoStatus>("idle");
  const [applied, setApplied] = useState<AppliedPromo | null>(null);
  const [error, setError] = useState<PromoError | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const requestIdRef = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);

  const setInput = useCallback((value: string) => {
    setInputState(value.toUpperCase());
  }, []);

  const run = useCallback(
    async (code: string, subtotal: number, mode: RunMode) => {
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      if (mode === "apply") {
        setStatus("loading");
        setError(null);
      } else {
        setIsRefreshing(true);
      }

      try {
        const result = await requestPromoValidation(
          { code, subtotalFils: subtotal },
          controller.signal,
        );

        // A newer request won. Drop this answer.
        if (requestId !== requestIdRef.current) {
          return;
        }

        if (result.ok) {
          setApplied(toApplied(result));
          setError(null);
          setStatus("applied");
        } else {
          setApplied(null);
          setError({
            reason: result.reason,
            message: result.message,
            ...(typeof result.minOrderFils === "number"
              ? { minOrderFils: result.minOrderFils }
              : {}),
          });
          setStatus("error");
        }
      } catch {
        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return;
        }
        setApplied(null);
        setError({
          reason: "PROMO_CHECK_FAILED",
          message: getPromoFailureMessage("PROMO_CHECK_FAILED"),
        });
        setStatus("error");
      } finally {
        if (requestId === requestIdRef.current) {
          setIsRefreshing(false);
        }
      }
    },
    [],
  );

  const remove = useCallback(() => {
    requestIdRef.current += 1;
    controllerRef.current?.abort();
    controllerRef.current = null;
    setApplied(null);
    setError(null);
    setStatus("idle");
    setIsRefreshing(false);
    setInputState("");
  }, []);

  const apply = useCallback(() => {
    if (!enabled || subtotalFils <= 0) {
      setStatus("error");
      setApplied(null);
      setError({
        reason: "INVALID_SUBTOTAL",
        message: getPromoFailureMessage("INVALID_SUBTOTAL"),
      });
      return;
    }

    // Block a second click while a check is in flight.
    if (status === "loading" || isRefreshing) {
      return;
    }

    const code = normalizePromoCode(input);

    if (code.length === 0) {
      setStatus("error");
      setApplied(null);
      setError({
        reason: "INVALID_REQUEST",
        message: getPromoFailureMessage("INVALID_REQUEST"),
      });
      return;
    }

    void run(code, subtotalFils, "apply");
  }, [enabled, input, isRefreshing, run, status, subtotalFils]);

  // A cart change can make an old error wrong. Example: the subtotal grows
  // above the minimum after a minimum order error. Clear it.
  const subtotalRef = useRef(subtotalFils);
  useEffect(() => {
    if (subtotalRef.current === subtotalFils) {
      return;
    }

    subtotalRef.current = subtotalFils;
    setStatus((current) => (current === "error" ? "idle" : current));
    setError((current) => (current === null ? current : null));
  }, [subtotalFils]);

  const appliedCode = applied?.code ?? null;
  const appliedSubtotal = applied?.subtotalFils ?? null;

  // Recheck an applied code when the cart subtotal changes.
  useEffect(() => {
    if (appliedCode === null || appliedSubtotal === null) {
      return;
    }

    if (!enabled || subtotalFils <= 0) {
      remove();
      return;
    }

    if (appliedSubtotal === subtotalFils) {
      return;
    }

    void run(appliedCode, subtotalFils, "refresh");
  }, [appliedCode, appliedSubtotal, enabled, remove, run, subtotalFils]);

  return {
    status,
    input,
    applied,
    error,
    isRefreshing,
    setInput,
    apply,
    remove,
  };
}
