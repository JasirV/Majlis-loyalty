import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PromoStatusAction } from "@/components/admin/PromoStatusAction";
import { PromoStatusBadge } from "@/components/admin/PromoStatusBadge";
import { RedemptionHistory } from "@/components/admin/RedemptionHistory";
import { buttonClasses } from "@/components/ui/Button";
import { getPromo, listRedemptions } from "@/features/admin/queries";
import { getServerI18n } from "@/i18n/server";
import { promoDiscountText } from "@/i18n/messages";
import { formatAed } from "@/lib/utils/money";
import { formatDateTime } from "@/lib/utils/datetime";

export const dynamic = "force-dynamic";

interface PromoDetailPageProps {
  params: { id: string };
}

export async function generateMetadata({
  params,
}: PromoDetailPageProps): Promise<Metadata> {
  const { t } = getServerI18n();
  const promo = await getPromo(params.id);

  return { title: promo ? promo.code : t.admin.detail.detailsTitle };
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-border py-3 first:border-t-0 first:pt-0">
      <dt className="text-[0.6rem] uppercase tracking-[0.16em] text-muted">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-foreground">{value}</dd>
    </div>
  );
}

export default async function PromoDetailPage({ params }: PromoDetailPageProps) {
  const { t, locale } = getServerI18n();
  const copy = t.admin.detail;
  const promo = await getPromo(params.id);

  if (!promo) {
    notFound();
  }

  const redemptions = await listRedemptions(promo.id);

  const discount = promoDiscountText(
    t,
    promo.discountType,
    promo.discountValue,
  );

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/promos"
          className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-muted underline decoration-border underline-offset-4 transition hover:text-foreground"
        >
          {copy.back}
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1
                dir="ltr"
                className="text-3xl font-light tracking-[0.04em] text-foreground sm:text-4xl"
              >
                {promo.code}
              </h1>
              <PromoStatusBadge status={promo.status} />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {copy.usageLine(promo.usedCount, promo.maxUses)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <PromoStatusAction
              promoId={promo.id}
              code={promo.code}
              isActive={promo.isActive}
              size="md"
            />
            <Link
              href={`/admin/promos/${promo.id}/edit`}
              className={buttonClasses("primary", "md")}
            >
              {copy.editCta}
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="details-heading" className="order-2 space-y-4 lg:order-1">
          <h2
            id="details-heading"
            className="text-2xl font-medium text-foreground"
          >
            {copy.historyTitle}
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            {redemptions.length === 0
              ? copy.noHistory
              : copy.historyCount(redemptions.length)}
          </p>
          <RedemptionHistory redemptions={redemptions} />
        </section>

        <aside aria-labelledby="settings-heading" className="order-1 lg:order-2">
          <div className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
            <h2
              id="settings-heading"
              className="text-2xl font-medium text-foreground"
            >
              {copy.detailsTitle}
            </h2>

            <dl className="mt-5">
              <DetailRow label={copy.discount} value={discount} />
              <DetailRow
                label={copy.minOrder}
                value={
                  promo.minOrderFils > 0
                    ? formatAed(promo.minOrderFils)
                    : copy.noMinimum
                }
              />
              <DetailRow
                label={copy.maxDiscount}
                value={
                  promo.maxDiscountFils === null
                    ? copy.noCap
                    : formatAed(promo.maxDiscountFils)
                }
              />
              <DetailRow
                label={copy.maxUses}
                value={
                  promo.maxUses === null
                    ? t.common.unlimited
                    : String(promo.maxUses)
                }
              />
              <DetailRow
                label={copy.starts}
                value={formatDateTime(promo.startsAt, locale)}
              />
              <DetailRow
                label={copy.expires}
                value={
                  promo.expiresAt
                    ? formatDateTime(promo.expiresAt, locale)
                    : copy.noEndDate
                }
              />
              <DetailRow
                label={copy.created}
                value={formatDateTime(promo.createdAt, locale)}
              />
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
