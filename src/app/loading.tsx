import { getServerI18n } from "@/i18n/server";

/** Skeleton shown while a page loads. */
export default function RootLoading() {
  const { t } = getServerI18n();

  return (
    <div
      className="mx-auto flex min-h-screen max-w-content flex-col items-center justify-center px-6"
      aria-hidden="true"
    >
      <div className="w-full max-w-md space-y-4 animate-pulse">
        <div className="h-3 w-24 rounded-full bg-border mx-auto" />
        <div className="h-10 w-48 rounded-xl bg-border/70 mx-auto" />
        <div className="h-3 w-64 rounded-full bg-border/60 mx-auto" />
      </div>
      <p className="sr-only" role="status">
        {t.common.loading}
      </p>
    </div>
  );
}
