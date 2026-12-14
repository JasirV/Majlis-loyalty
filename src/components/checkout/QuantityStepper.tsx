"use client";

import { useI18n } from "@/i18n/locale-context";
import { cn } from "@/lib/utils/cn";

export interface QuantityStepperProps {
  quantity: number;
  itemLabel: string;
  onDecrease: () => void;
  onIncrease: () => void;
  canDecrease?: boolean;
  canIncrease?: boolean;
  className?: string;
}

const BUTTON_CLASSES =
  "grid h-11 w-11 place-items-center rounded-full text-xl leading-none transition " +
  "hover:bg-background disabled:cursor-not-allowed disabled:text-muted/40 disabled:hover:bg-transparent";

/** Accessible minus and plus control for one cart line. */
export function QuantityStepper({
  quantity,
  itemLabel,
  onDecrease,
  onIncrease,
  canDecrease = true,
  canIncrease = true,
  className,
}: QuantityStepperProps) {
  const { t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.checkout.quantityGroup(itemLabel)}
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-surface",
        className,
      )}
    >
      <button
        type="button"
        onClick={onDecrease}
        disabled={!canDecrease}
        aria-label={t.checkout.decreaseAria(itemLabel)}
        className={BUTTON_CLASSES}
      >
        <span aria-hidden="true">−</span>
      </button>
      <span
        aria-live="polite"
        className="min-w-[2rem] text-center text-sm font-medium tabular-nums"
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        disabled={!canIncrease}
        aria-label={t.checkout.increaseAria(itemLabel)}
        className={BUTTON_CLASSES}
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}
