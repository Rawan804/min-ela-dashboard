import { PRICING_UNIT_LABELS } from "../constants";
import { formatDecimal } from "../format";
import type { Rate } from "../types";

export const Amount = ({ rate, large }: { rate: Rate; large?: boolean }) => (
  <span className="whitespace-nowrap">
    <span className={`font-bold tabular-nums ${large ? "text-2xl" : ""}`}>{formatDecimal(rate.amount)}</span>{" "}
    <span className="text-xs text-muted-foreground">
      {rate.currencyCode} · {PRICING_UNIT_LABELS[rate.pricingUnit]}
    </span>
  </span>
);
