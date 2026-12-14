"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Field, inputClasses } from "@/components/ui/Field";
import { createPromoAction, updatePromoAction } from "@/features/admin/actions";
import { useI18n } from "@/i18n/locale-context";
import type { PromoFormFieldErrors, PromoFormValues } from "@/types/admin";

export interface PromoFormProps {
  mode: "create" | "edit";
  promoId?: string;
  initialValues: PromoFormValues;
  /** Current used count, shown on edit. */
  usedCount?: number;
}

/** Create and edit form for a promo code. */
export function PromoForm({
  mode,
  promoId,
  initialValues,
  usedCount,
}: PromoFormProps) {
  const router = useRouter();
  const { t } = useI18n();
  const copy = t.admin.form;

  const [values, setValues] = useState<PromoFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<PromoFormFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const isPercentage = values.discountType === "percentage";

  function update<K extends keyof PromoFormValues>(
    key: K,
    value: PromoFormValues[K],
  ) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setFieldErrors((previous) => ({ ...previous, [key]: undefined }));
    setFormError(null);
    setSavedMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPending(true);
    setFormError(null);
    setSavedMessage(null);

    try {
      const result =
        mode === "create"
          ? await createPromoAction(values)
          : await updatePromoAction(promoId ?? "", values);

      if (result.status === "error") {
        setFormError(result.message);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      if (mode === "create" && result.id) {
        router.push(`/admin/promos/${result.id}`);
        router.refresh();
        return;
      }

      setSavedMessage(copy.saved);
      router.refresh();
    } catch {
      setFormError(copy.createFailed);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label={copy.code}
          htmlFor="promo-code"
          error={fieldErrors.code}
          hint={copy.codeHint}
          className="sm:col-span-2"
        >
          <input
            id="promo-code"
            name="code"
            type="text"
            dir="ltr"
            autoComplete="off"
            spellCheck={false}
            maxLength={32}
            value={values.code}
            onChange={(event) =>
              update("code", event.target.value.toUpperCase())
            }
            disabled={isPending}
            aria-invalid={Boolean(fieldErrors.code)}
            aria-describedby={fieldErrors.code ? "promo-code-message" : undefined}
            placeholder={copy.codePlaceholder}
            className={`${inputClasses} uppercase tracking-[0.12em]`}
          />
        </Field>

        <Field label={copy.discountType} htmlFor="discount-type">
          <select
            id="discount-type"
            name="discountType"
            value={values.discountType}
            onChange={(event) =>
              update(
                "discountType",
                event.target.value === "fixed" ? "fixed" : "percentage",
              )
            }
            disabled={isPending}
            className={inputClasses}
          >
            <option value="percentage">{copy.percentage}</option>
            <option value="fixed">{copy.fixed}</option>
          </select>
        </Field>

        <Field
          label={copy.discountValue}
          htmlFor="discount-value"
          error={fieldErrors.discountValue}
          hint={
            isPercentage ? copy.discountHintPercent : copy.discountHintFixed
          }
        >
          <div className="relative">
            <input
              id="discount-value"
              name="discountValue"
              type="text"
              dir="ltr"
              inputMode={isPercentage ? "numeric" : "decimal"}
              autoComplete="off"
              value={values.discountValue}
              onChange={(event) => update("discountValue", event.target.value)}
              disabled={isPending}
              aria-invalid={Boolean(fieldErrors.discountValue)}
              aria-describedby="discount-value-message"
              placeholder={isPercentage ? "10" : "10.00"}
              className={`${inputClasses} pe-14`}
            />
            <span className="pointer-events-none absolute inset-y-0 end-4 flex items-center text-xs uppercase tracking-[0.14em] text-muted">
              {isPercentage ? "%" : "AED"}
            </span>
          </div>
        </Field>

        <Field
          label={copy.minOrder}
          htmlFor="min-order"
          optional
          error={fieldErrors.minOrderAed}
          hint={copy.minOrderHint}
        >
          <input
            id="min-order"
            name="minOrderAed"
            type="text"
            dir="ltr"
            inputMode="decimal"
            autoComplete="off"
            value={values.minOrderAed}
            onChange={(event) => update("minOrderAed", event.target.value)}
            disabled={isPending}
            aria-invalid={Boolean(fieldErrors.minOrderAed)}
            placeholder="50.00"
            className={inputClasses}
          />
        </Field>

        <Field
          label={copy.maxDiscount}
          htmlFor="max-discount"
          optional
          error={fieldErrors.maxDiscountAed}
          hint={copy.maxDiscountHint}
        >
          <input
            id="max-discount"
            name="maxDiscountAed"
            type="text"
            dir="ltr"
            inputMode="decimal"
            autoComplete="off"
            value={values.maxDiscountAed}
            onChange={(event) => update("maxDiscountAed", event.target.value)}
            disabled={isPending}
            aria-invalid={Boolean(fieldErrors.maxDiscountAed)}
            placeholder="50.00"
            className={inputClasses}
          />
        </Field>

        <Field
          label={copy.maxUses}
          htmlFor="max-uses"
          optional
          error={fieldErrors.maxUses}
          hint={
            usedCount !== undefined
              ? copy.maxUsesHintEdit(usedCount)
              : copy.maxUsesHint
          }
        >
          <input
            id="max-uses"
            name="maxUses"
            type="text"
            dir="ltr"
            inputMode="numeric"
            autoComplete="off"
            value={values.maxUses}
            onChange={(event) => update("maxUses", event.target.value)}
            disabled={isPending}
            aria-invalid={Boolean(fieldErrors.maxUses)}
            placeholder="1000"
            className={inputClasses}
          />
        </Field>

        <Field
          label={copy.starts}
          htmlFor="starts-at"
          error={fieldErrors.startsAt}
          hint={copy.startsHint}
        >
          <input
            id="starts-at"
            name="startsAt"
            type="datetime-local"
            dir="ltr"
            value={values.startsAt}
            onChange={(event) => update("startsAt", event.target.value)}
            disabled={isPending}
            aria-invalid={Boolean(fieldErrors.startsAt)}
            className={inputClasses}
          />
        </Field>

        <Field
          label={copy.expires}
          htmlFor="expires-at"
          optional
          error={fieldErrors.expiresAt}
          hint={copy.expiresHint}
        >
          <input
            id="expires-at"
            name="expiresAt"
            type="datetime-local"
            dir="ltr"
            value={values.expiresAt}
            onChange={(event) => update("expiresAt", event.target.value)}
            disabled={isPending}
            aria-invalid={Boolean(fieldErrors.expiresAt)}
            className={inputClasses}
          />
        </Field>

        <div className="sm:col-span-2">
          <label className="flex min-h-11 flex-wrap items-center gap-3 rounded-xl border border-border bg-background/60 px-3.5 py-2">
            <input
              id="is-active"
              name="isActive"
              type="checkbox"
              checked={values.isActive}
              onChange={(event) => update("isActive", event.target.checked)}
              disabled={isPending}
              className="h-4 w-4 rounded border-border text-foreground accent-gold"
            />
            <span className="text-sm text-foreground">{copy.active}</span>
            <span className="text-xs text-muted">{copy.activeHint}</span>
          </label>
        </div>
      </div>

      {formError ? (
        <p role="alert" className="mt-5 text-xs leading-relaxed text-danger">
          {formError}
        </p>
      ) : null}

      {savedMessage ? (
        <p role="status" className="mt-5 text-xs leading-relaxed text-success">
          {savedMessage}
        </p>
      ) : null}

      <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-border pt-6">
        <Button type="submit" disabled={isPending} aria-busy={isPending}>
          {isPending
            ? t.common.saving
            : mode === "create"
              ? copy.create
              : t.common.save}
        </Button>
        <Link
          href={mode === "create" ? "/admin/promos" : `/admin/promos/${promoId}`}
          className="inline-flex min-h-11 items-center px-2 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-muted transition hover:text-foreground"
        >
          {t.common.cancel}
        </Link>
      </div>
    </form>
  );
}
