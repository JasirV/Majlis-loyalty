import Link from "next/link";

import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { getServerI18n } from "@/i18n/server";

export default function HomePage() {
  const { t } = getServerI18n();

  return (
    <main className="relative mx-auto flex min-h-screen max-w-content flex-col items-center justify-center px-6 text-center">
      <div className="absolute inset-x-0 top-0 flex justify-end px-6 py-5">
        <LanguageSwitcher />
      </div>

      <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">
        {t.home.eyebrow}
      </p>
      <h1 className="mt-6 text-4xl font-semibold text-foreground sm:text-6xl">
        {t.home.title}
      </h1>
      <p className="mt-4 max-w-xl text-base text-muted">
        {t.home.description}
      </p>
      <Link
        href="/checkout"
        className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-foreground px-6 text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:bg-gold-strong"
      >
        {t.home.cta}
      </Link>
    </main>
  );
}
