import { cn } from "cn";

/** Compact "what's included" chips with an overflow counter, so cards/rows keep a fixed height. */
export function InclusionChips({ items, max = 4, className }: { items: string[]; max?: number; className?: string }) {
  if (items.length === 0) return <span className="text-sm text-muted-foreground">لا يوجد مشمول محدد</span>;
  const shown = items.slice(0, max);
  const rest = items.length - shown.length;
  return (
    <ul className={cn("flex flex-wrap content-start gap-1.5", className)} aria-label="المشمول في الباقة">
      {shown.map((item) => (
        <li key={item} className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground/80">{item}</li>
      ))}
      {rest > 0 && (
        <li className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground" title={items.slice(max).join("، ")}>
          +{rest.toLocaleString("ar-u-nu-latn")}
        </li>
      )}
    </ul>
  );
}
