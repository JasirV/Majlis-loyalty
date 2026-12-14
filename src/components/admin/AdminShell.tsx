import Link from "next/link";
import type { ReactNode } from "react";

import { AdminNav } from "@/components/admin/AdminNav";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { logoutAction } from "@/features/admin/actions";
import { getServerI18n } from "@/i18n/server";

export interface AdminShellProps {
  email: string;
  children: ReactNode;
}

/** Top bar and content frame for every admin page. */
export function AdminShell({ email, children }: AdminShellProps) {
  const { t } = getServerI18n();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto w-full max-w-content px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-4">
              <Link
                href="/admin"
                className="font-heading text-xl uppercase tracking-[0.28em] text-foreground transition hover:text-gold-strong"
              >
                {t.common.brand}
              </Link>
              <span className="hidden h-5 w-px bg-border sm:block" />
              <span className="text-[0.65rem] uppercase tracking-[0.24em] text-gold-strong">
                {t.common.admin}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                dir="ltr"
                className="hidden max-w-[16rem] truncate text-xs text-muted sm:inline"
              >
                {email}
              </span>
              <LanguageSwitcher />
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex min-h-9 items-center rounded-full border border-border px-3 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-muted transition hover:border-danger/40 hover:text-danger"
                >
                  {t.common.signOut}
                </button>
              </form>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-border py-3">
            <AdminNav />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-content px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
        {children}
      </main>
    </div>
  );
}
