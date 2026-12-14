"use client";

import Link from "next/link";

import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { useI18n } from "@/i18n/locale-context";

/** Top bar for checkout: brand on the start side, trust note and language. */
export function CheckoutHeader() {
  const { t } = useI18n();

  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-content flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Link
          href="/"
          className="font-heading text-xl uppercase tracking-[0.28em] text-foreground transition hover:text-gold-strong sm:text-2xl"
        >
          {t.common.brand}
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          <p className="hidden items-center gap-2 text-[0.65rem] uppercase tracking-[0.2em] text-muted sm:flex">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-4 w-4 text-gold-strong"
            >
              <rect x="4.5" y="10" width="15" height="10" rx="2" />
              <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
            </svg>
            {t.checkout.secure}
          </p>
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
