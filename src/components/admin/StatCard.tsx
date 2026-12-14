import Link from "next/link";

export interface StatCardProps {
  label: string;
  value: number;
  hint: string;
  href?: string;
}

/** One dashboard number. */
export function StatCard({ label, value, hint, href }: StatCardProps) {
  const body = (
    <>
      <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">
        {label}
      </p>
      <p className="mt-3 font-heading text-3xl font-light leading-none tabular-nums text-foreground sm:text-4xl">
        {value.toLocaleString("en-AE")}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted">{hint}</p>
    </>
  );

  const classes =
    "block rounded-card border border-border bg-surface p-5 shadow-card transition";

  if (!href) {
    return <div className={classes}>{body}</div>;
  }

  return (
    <Link href={href} className={`${classes} hover:border-gold/60`}>
      {body}
    </Link>
  );
}
