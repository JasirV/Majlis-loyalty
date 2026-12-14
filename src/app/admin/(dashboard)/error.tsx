"use client";

import { Button } from "@/components/ui/Button";
import { useI18n } from "@/i18n/locale-context";

/** Shown when an admin page cannot load its data. No stack traces. */
export default function AdminError({ reset }: { reset: () => void }) {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-lg rounded-card border border-border bg-surface p-8 text-center shadow-card">
      <h1 className="text-2xl font-light text-foreground sm:text-3xl">
        {t.admin.loadFailedTitle}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {t.admin.loadFailedBody}
      </p>
      <div className="mt-6 flex justify-center">
        <Button onClick={reset}>{t.common.tryAgain}</Button>
      </div>
    </div>
  );
}
