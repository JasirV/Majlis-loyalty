import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/admin/LoginForm";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { logoutAction } from "@/features/admin/actions";
import { getAdminSession } from "@/features/admin/auth";
import { getServerI18n } from "@/i18n/server";

export function generateMetadata(): Metadata {
  const { t } = getServerI18n();

  return { title: t.admin.login.title };
}

export const dynamic = "force-dynamic";

interface AdminLoginPageProps {
  searchParams: { denied?: string; problem?: string };
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const session = await getAdminSession();
  const { t } = getServerI18n();

  if (session.status === "admin") {
    redirect("/admin");
  }

  const notice =
    session.status === "not-admin"
      ? t.admin.login.notAdmin(session.email)
      : searchParams.denied
        ? t.admin.login.denied
        : searchParams.problem
          ? t.admin.login.problem
          : undefined;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-end">
          <LanguageSwitcher />
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="font-heading text-xl uppercase tracking-[0.3em] text-foreground transition hover:text-gold-strong sm:text-2xl"
          >
            {t.common.brand}
          </Link>
          <p className="mt-3 text-[0.65rem] uppercase tracking-[0.28em] text-gold-strong">
            {t.admin.login.eyebrow}
          </p>
        </div>

        <div className="mt-8 rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
                      <h1 className="text-2xl font-light text-foreground sm:text-3xl">
            {t.admin.login.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {t.admin.login.subtitle}
          </p>

          <div className="mt-6">
            <LoginForm notice={notice} />
          </div>
        </div>

        {session.status === "not-admin" ? (
          <form action={logoutAction} className="mt-4 text-center">
            <button
              type="submit"
              className="text-[0.65rem] font-medium uppercase tracking-[0.16em] text-muted underline decoration-border underline-offset-4 transition hover:text-foreground"
            >
              {t.admin.login.signOutOfAccount}
            </button>
          </form>
        ) : null}

        <p className="mt-6 text-center text-xs text-muted">
          <Link
            href="/"
            className="underline decoration-border underline-offset-4 hover:text-foreground"
          >
            {t.admin.login.backToStore}
          </Link>
        </p>
      </div>
    </div>
  );
}
