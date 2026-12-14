import { getServerI18n } from "@/i18n/server";

/** Skeleton for admin pages while the data loads. */
export default function AdminLoading() {
  const { t } = getServerI18n();

  return (
    <div className="animate-pulse space-y-8" aria-hidden="true">
      <div className="space-y-3">
        <div className="h-3 w-28 rounded-full bg-border" />
        <div className="h-10 w-56 rounded-xl bg-border/70" />
        <div className="h-3 w-72 rounded-full bg-border/60" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div
            key={key}
            className="h-32 rounded-card border border-border bg-surface"
          />
        ))}
      </div>

      <div className="h-72 rounded-card border border-border bg-surface" />

      <p className="sr-only" role="status">
        {t.admin.loading}
      </p>
    </div>
  );
}
