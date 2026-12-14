import Link from "next/link";

import { buttonClasses } from "@/components/ui/Button";
import { getServerI18n } from "@/i18n/server";

export default function AdminNotFound() {
  const { t } = getServerI18n();
  const copy = t.admin;

  return (
    <div className="mx-auto max-w-lg rounded-card border border-border bg-surface p-8 text-center shadow-card">
      <h1 className="text-2xl font-light text-foreground sm:text-3xl">
        {copy.notFoundTitle}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {copy.notFoundBody}
      </p>
      <div className="mt-6 flex justify-center">
        <Link href="/admin/promos" className={buttonClasses("primary", "md")}>
          {copy.notFoundCta}
        </Link>
      </div>
    </div>
  );
}
