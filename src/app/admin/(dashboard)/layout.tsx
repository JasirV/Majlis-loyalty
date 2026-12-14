import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/features/admin/auth";

/**
 * Server side guard for every admin page.
 * The middleware refreshes the session; this layout checks the role in the
 * database. Every server action checks again before it writes.
 */
export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getAdminSession();

  if (session.status === "anonymous") {
    redirect("/admin/login");
  }

  if (session.status === "error") {
    redirect("/admin/login?problem=1");
  }

  if (session.status === "not-admin") {
    redirect("/admin/login?denied=1");
  }

  return <AdminShell email={session.email}>{children}</AdminShell>;
}
