/** String based on purpose: money must not pass through floating-point numbers. */
export function formatDecimal(value: string) {
  const [whole, fraction = ""] = value.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const trimmed = fraction.replace(/0+$/, "");
  return trimmed ? `${grouped}.${trimmed}` : grouped;
}

export const formatDate = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("ar-u-nu-latn", { year: "numeric", month: "short", day: "numeric" })
    : "—";

/** A row is current when it has not been closed. */
export const isCurrent = (row: { effectiveTo?: string | null }) =>
  !row.effectiveTo || new Date(row.effectiveTo).getTime() > Date.now();
