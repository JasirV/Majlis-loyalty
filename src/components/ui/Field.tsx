"use client";

import type { ReactNode } from "react";

import { useI18n } from "@/i18n/locale-context";
import { cn } from "@/lib/utils/cn";

export const inputClasses =
  "min-h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-foreground " +
  "placeholder:text-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold " +
  "focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-background disabled:text-muted";

export interface FieldProps {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}

/** Label, control, hint and error for one form field. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  optional = false,
  children,
  className,
}: FieldProps) {
  const { t } = useI18n();
  const messageId = `${htmlFor}-message`;

  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted"
        >
          {label}
        </label>
        {optional ? (
          <span className="text-[0.65rem] text-muted/70">
            {t.common.optional}
          </span>
        ) : null}
      </div>

      <div className="mt-2">{children}</div>

      {error ? (
        <p id={messageId} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-xs leading-relaxed text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
