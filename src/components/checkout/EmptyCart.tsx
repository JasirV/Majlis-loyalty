"use client";

import { useI18n } from "@/i18n/locale-context";

export interface EmptyCartProps {
  onAddDemoItems: () => void;
}

/** Shown when no product is in the cart. */
export function EmptyCart({ onAddDemoItems }: EmptyCartProps) {
  const { t } = useI18n();

  return (
    <div className="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center">
      <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold-strong">
        {t.checkout.emptyEyebrow}
      </p>
      <h2 className="mt-3 text-2xl font-medium text-foreground">
        {t.checkout.emptyTitle}
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
        {t.checkout.emptyDescription}
      </p>
      <button
        type="button"
        onClick={onAddDemoItems}
        className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full border border-foreground px-6 text-xs font-medium uppercase tracking-[0.18em] text-foreground transition hover:bg-foreground hover:text-white"
      >
        {t.checkout.emptyCta}
      </button>
    </div>
  );
}
