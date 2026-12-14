import { cn } from "@/lib/utils/cn";
import { formatAed } from "@/lib/utils/money";

type PriceSize = "sm" | "md" | "lg" | "xl";
type PriceTone = "default" | "muted" | "gold" | "success";

const SIZE_CLASSES: Record<PriceSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-2xl font-medium",
  xl: "text-3xl font-medium",
};

const TONE_CLASSES: Record<PriceTone, string> = {
  default: "text-foreground",
  muted: "text-muted",
  gold: "text-gold-strong",
  success: "text-success",
};

export interface PriceProps {
  amountFils: number;
  size?: PriceSize;
  tone?: PriceTone;
  className?: string;
}

/**
 * Show an amount in fils as "AED 0.00".
 * The value is always left to right, so the number reads the same in Arabic.
 */
export function Price({
  amountFils,
  size = "md",
  tone = "default",
  className,
}: PriceProps) {
  return (
    <span
      dir="ltr"
      className={cn(
        "inline-block tabular-nums whitespace-nowrap",
        SIZE_CLASSES[size],
        TONE_CLASSES[tone],
        className,
      )}
    >
      {formatAed(amountFils)}
    </span>
  );
}
