import type { Metadata } from "next";
import Link from "next/link";

import { PromoForm } from "@/components/admin/PromoForm";
import { nowDateTimeLocalValue } from "@/lib/utils/datetime";
import { getServerI18n } from "@/i18n/server";
import type { PromoFormValues } from "@/types/admin";

export function generateMetadata(): Metadata {
  const { t } = getServerI18n();

  return { title: t.admin.create.title };
}

const INITIAL_VALUES: PromoFormValues = {
  code: "",
  discountType: "percentage",
  discountValue: "",
  minOrderAed: "",
  maxDiscountAed: "",
  maxUses: "",
  startsAt: "",
  expiresAt: "",
  isActive: true,
};

export default function CreatePromoPage() {
  const { t } = getServerI18n();
  const copy = t.admin.create;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link
          href="/admin/promos"
          className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-muted underline decoration-border underline-offset-4 transition hover:text-foreground"
        >
          {copy.back}
        </Link>
        <h1 className="mt-4 text-3xl font-light leading-tight text-foreground sm:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {copy.description}
        </p>
      </div>

      <PromoForm
        mode="create"
        initialValues={{
          ...INITIAL_VALUES,
          startsAt: nowDateTimeLocalValue(),
        }}
      />
    </div>
  );
}
