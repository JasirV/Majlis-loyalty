import type { Metadata } from "next";
import Link from "next/link";

import { PromoTable } from "@/components/admin/PromoTable";
import { StatCard } from "@/components/admin/StatCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClasses } from "@/components/ui/Button";
import {
  getDashboardStats,
  listRecentPromos,
} from "@/features/admin/queries";
import { getServerI18n } from "@/i18n/server";

export function generateMetadata(): Metadata {
  const { t } = getServerI18n();

  return { title: t.admin.overview.title };
}

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { t } = getServerI18n();
  const copy = t.admin.overview;
  const [stats, recentPromos] = await Promise.all([
    getDashboardStats(),
    listRecentPromos(5),
  ]);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.28em] text-gold-strong">
            {copy.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-light leading-tight text-foreground sm:text-4xl">
            {copy.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {copy.subtitle}
          </p>
        </div>

        <Link
          href="/admin/promos/create"
          className={buttonClasses("primary", "md")}
        >
          {copy.create}
        </Link>
      </div>

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          {copy.statsHeading}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label={copy.total}
            value={stats.totalPromos}
            hint={copy.totalHint}
            href="/admin/promos"
          />
          <StatCard
            label={copy.active}
            value={stats.activePromos}
            hint={copy.activeHint}
          />
          <StatCard
            label={copy.redemptions}
            value={stats.totalRedemptions}
            hint={copy.redemptionsHint}
          />
          <StatCard
            label={copy.expired}
            value={stats.expiredPromos}
            hint={copy.expiredHint}
          />
        </div>
      </section>

      <section aria-labelledby="recent-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="recent-heading"
            className="text-2xl font-medium text-foreground"
          >
            {copy.recent}
          </h2>
          <Link
            href="/admin/promos"
            className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-muted underline decoration-border underline-offset-4 transition hover:text-foreground"
          >
            {t.common.viewAll}
          </Link>
        </div>

        {recentPromos.length === 0 ? (
          <EmptyState
            title={copy.emptyTitle}
            description={copy.emptyDescription}
            action={
              <Link
                href="/admin/promos/create"
                className={buttonClasses("primary", "sm")}
              >
                {copy.create}
              </Link>
            }
          />
        ) : (
          <PromoTable promos={recentPromos} caption={copy.recentCaption} />
        )}
      </section>
    </div>
  );
}
