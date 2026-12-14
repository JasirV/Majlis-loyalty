import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PromoForm } from "@/components/admin/PromoForm";
import { PromoStatusBadge } from "@/components/admin/PromoStatusBadge";
import { getPromo } from "@/features/admin/queries";
import { getServerI18n } from "@/i18n/server";
import { toDateTimeLocalValue } from "@/lib/utils/datetime";
import { filsToAedInput } from "@/lib/validations/promo-admin";
import type { PromoFormValues } from "@/types/admin";

export const dynamic = "force-dynamic";

interface EditPromoPageProps {
  params: { id: string };
}

export async function generateMetadata({
  params,
}: EditPromoPageProps): Promise<Metadata> {
  const { t } = getServerI18n();
  const promo = await getPromo(params.id);

  return { title: promo ? t.admin.edit.title(promo.code) : t.admin.promos.title };
}

export default async function EditPromoPage({ params }: EditPromoPageProps) {
  const { t } = getServerI18n();
  const copy = t.admin.edit;
  const promo = await getPromo(params.id);

  if (!promo) {
    notFound();
  }

  const initialValues: PromoFormValues = {
    code: promo.code,
    discountType: promo.discountType,
    discountValue:
      promo.discountType === "percentage"
        ? String(promo.discountValue)
        : filsToAedInput(promo.discountValue),
    minOrderAed:
      promo.minOrderFils > 0 ? filsToAedInput(promo.minOrderFils) : "",
    maxDiscountAed: filsToAedInput(promo.maxDiscountFils),
    maxUses: promo.maxUses === null ? "" : String(promo.maxUses),
    startsAt: toDateTimeLocalValue(promo.startsAt),
    expiresAt: toDateTimeLocalValue(promo.expiresAt),
    isActive: promo.isActive,
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link
          href={`/admin/promos/${promo.id}`}
          className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-muted underline decoration-border underline-offset-4 transition hover:text-foreground"
        >
          {copy.back(promo.code)}
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-light leading-tight text-foreground sm:text-4xl">
            {copy.title(promo.code)}
          </h1>
          <PromoStatusBadge status={promo.status} />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {copy.description}
        </p>
      </div>

      <PromoForm
        mode="edit"
        promoId={promo.id}
        initialValues={initialValues}
        usedCount={promo.usedCount}
      />
    </div>
  );
}
