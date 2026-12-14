import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

/** Shared empty state for tables and lists. */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-card border border-dashed border-border bg-background/60 px-6 py-12 text-center">
      <span
        aria-hidden="true"
        className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 text-gold-strong"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          className="h-5 w-5"
        >
          <path d="M4 8.5V18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8.5" />
          <path d="M3 8.5 5.5 4h13L21 8.5" />
          <path d="M3 8.5h18" />
        </svg>
      </span>
      <h3 className="mt-4 text-xl font-medium text-foreground">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
        {description}
      </p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}
