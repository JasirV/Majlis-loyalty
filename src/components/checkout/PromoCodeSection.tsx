"use client";

import type { FormEvent } from "react";

import { useI18n } from "@/i18n/locale-context";
import { promoDiscountText, promoErrorText } from "@/i18n/messages";
import { formatAed } from "@/lib/utils/money";
import type { AppliedPromo, PromoError, PromoStatus } from "@/types/promo";

export interface PromoCodeSectionProps {
  status: PromoStatus;
  code: string;
  applied: AppliedPromo | null;
  error: PromoError | null;
  isRefreshing: boolean;
  /** True when the cart has no items. */
  disabled: boolean;
  onCodeChange: (value: string) => void;
  onApply: () => void;
  onRemove: () => void;
}

const INPUT_CLASSES =
  "min-h-11 w-full min-w-0 rounded-full border bg-surface px-4 text-sm tracking-[0.08em] text-foreground uppercase " +
  "placeholder:normal-case placeholder:tracking-normal placeholder:text-muted/60 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 " +
  "disabled:cursor-not-allowed disabled:bg-surface/60 disabled:text-muted";

const APPLY_CLASSES =
  "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-foreground px-4 " +
  "text-xs font-medium uppercase tracking-[0.16em] text-foreground transition hover:bg-foreground hover:text-white " +
  "disabled:cursor-not-allowed disabled:border-border disabled:text-muted disabled:hover:bg-transparent";

/** Promo code form: empty, loading, applied and error states. */
export function PromoCodeSection({
  status,
  code,
  applied,
  error,
  isRefreshing,
  disabled,
  onCodeChange,
  onApply,
  onRemove,
}: PromoCodeSectionProps) {
  const { t } = useI18n();
  const isLoading = status === "loading";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply();
  }

  if (applied) {
    return (
      <div className="rounded-card border border-gold/50 bg-gold/10 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gold-strong">
              {t.promo.applied}
            </p>
            <p
              dir="ltr"
              className="mt-1 truncate text-sm font-medium tracking-[0.1em] text-foreground"
            >
              {applied.code}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {promoDiscountText(t, applied.discountType, applied.discountValue)}{" "}
              ·{" "}
              <span dir="ltr" className="inline-block font-medium text-success">
                {formatAed(applied.discountFils)}
              </span>{" "}
              {t.promo.savedSuffix}
            </p>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label={t.promo.removeAria(applied.code)}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-3 text-xs uppercase tracking-[0.16em] text-muted underline decoration-border underline-offset-4 transition hover:text-danger"
          >
            {t.common.remove}
          </button>
        </div>

        {isRefreshing ? (
          <p role="status" className="mt-3 text-xs text-muted">
            {t.promo.updating}
          </p>
        ) : null}
      </div>
    );
  }

  const describedBy = "promo-code-message";
  const message = error
    ? promoErrorText(t, error.reason, error.minOrderFils)
    : null;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-card border border-border bg-background/60 p-4"
    >
      <label
        htmlFor="promo-code"
        className="text-[0.65rem] uppercase tracking-[0.22em] text-muted"
      >
        {t.promo.label}
      </label>

      <div className="mt-2 flex gap-2">
        <input
          id="promo-code"
          name="promo-code"
          type="text"
          inputMode="text"
          dir="ltr"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={64}
          placeholder={t.promo.placeholder}
          value={code}
          onChange={(event) => onCodeChange(event.target.value)}
          disabled={disabled || isLoading}
          aria-invalid={status === "error"}
          aria-describedby={describedBy}
          className={`${INPUT_CLASSES} ${
            status === "error" ? "border-danger/60" : "border-border"
          }`}
        />
        <button
          type="submit"
          disabled={disabled || isLoading}
          aria-busy={isLoading}
          className={APPLY_CLASSES}
        >
          {isLoading ? (
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-muted/40 border-t-foreground"
            />
          ) : null}
          {isLoading ? t.promo.checking : t.promo.apply}
        </button>
      </div>

      {message ? (
        <p
          id={describedBy}
          role="alert"
          className="mt-2 text-xs leading-relaxed text-danger"
        >
          {message}
        </p>
      ) : (
        <p id={describedBy} className="mt-2 text-xs leading-relaxed text-muted">
          {disabled ? t.promo.hintDisabled : t.promo.hint}
        </p>
      )}

      <span role="status" className="sr-only">
        {isLoading ? t.promo.checkedStatus : ""}
      </span>
    </form>
  );
}
