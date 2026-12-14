const AED_FORMATTER = new Intl.NumberFormat("en-AE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format an amount in fils as AED with two decimal places.
 * Example: 1500 -> "AED 15.00"
 */
export function formatAed(amountFils: number): string {
  const safeAmount = Number.isFinite(amountFils) ? amountFils : 0;
  return `AED ${AED_FORMATTER.format(safeAmount / 100)}`;
}
