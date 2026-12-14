"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useI18n } from "@/i18n/locale-context";
import { cn } from "@/lib/utils/cn";

export function AdminNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  const links = [
    { href: "/admin", label: t.admin.nav.overview, exact: true },
    { href: "/admin/promos", label: t.admin.nav.promos, exact: false },
  ];

  return (
    <nav aria-label={t.common.admin} className="flex items-center gap-1">
      {links.map((link) => {
        const isActive = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex min-h-9 items-center rounded-full px-3 text-[0.65rem] font-medium uppercase tracking-[0.16em] transition",
              isActive
                ? "bg-foreground text-white"
                : "text-muted hover:text-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
