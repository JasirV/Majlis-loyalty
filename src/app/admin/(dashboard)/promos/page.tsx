import type { Metadata } from "next";
import Link from "next/link";

import { PromoTable } from "@/components/admin/PromoTable";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { listPromos } from "@/features/admin/queries";
import { getServerI18n } from "@/i18n/server";

export function generateMetadata(): Metadata {
  const { t } = getServerI18n();

  return { title: t.admin.promos.title };
}

export const dynamic = "force-dynamic";

export default async function AdminPromosPage() {
  const { t } = getServerI18n();
  const copy = t.admin.promos;
  const promos = await listPromos();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.28em] text-gold-strong">
            {copy.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-light leading-tight text-foreground sm:text-4xl">
            {copy.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {promos.length === 0
              ? copy.emptyCount
              : copy.count(promos.length)}
          </p>
        </div>

        <Link
          href="/admin/promos/create"
          className={buttonClasses("primary", "md")}
        >
          {copy.create}
        </Link>
      </div>

      {promos.length === 0 ? (
        <EmptyState
          title={copy.emptyTitle}
          description={copy.emptyDescription}
          action={
            <Link
              href="/admin/promos/create"
              className={buttonClasses("primary", "sm")}
            >
              {copy.emptyCta}
            </Link>
          }
        />
      ) : (
        <PromoTable promos={promos} caption={t.admin.table.caption} />
      )}
    </div>
  );
}
