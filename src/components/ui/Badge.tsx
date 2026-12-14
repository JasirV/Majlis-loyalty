import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type BadgeTone = "success" | "gold" | "danger" | "muted";

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: "border-success/30 bg-success/10 text-success",
  gold: "border-gold/40 bg-gold/10 text-gold-strong",
  danger: "border-danger/30 bg-danger/10 text-danger",
  muted: "border-border bg-background text-muted",
};

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

/** Small status pill. */
export function Badge({ tone = "muted", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.6rem] font-medium uppercase tracking-[0.14em]",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
