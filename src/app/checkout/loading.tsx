import { getServerI18n } from "@/i18n/server";

/** Skeleton shown while the checkout page loads. */
export default function CheckoutLoading() {
  const { t } = getServerI18n();

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-content px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        <div className="max-w-2xl animate-pulse space-y-3" aria-hidden="true">
          <div className="h-3 w-24 rounded-full bg-border" />
          <div className="h-10 w-56 rounded-xl bg-border/70" />
          <div className="h-3 w-72 rounded-full bg-border/60" />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_23rem]">
          <div className="animate-pulse space-y-4" aria-hidden="true">
            <div className="h-28 rounded-card bg-surface" />
            <div className="h-28 rounded-card bg-surface" />
          </div>
          <div className="animate-pulse rounded-card border border-border bg-surface p-6" aria-hidden="true">
            <div className="h-6 w-32 rounded bg-border/70" />
            <div className="mt-6 h-4 w-full rounded bg-border/60" />
            <div className="mt-3 h-4 w-2/3 rounded bg-border/60" />
          </div>
        </div>
      </div>
      <p className="sr-only" role="status">
        {t.common.loading}
      </p>
    </div>
  );
}
