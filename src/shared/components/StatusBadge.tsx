import { cn } from "cn";

export type StatusTone = "success" | "warning" | "danger" | "info" | "muted";

/** شارة حالة موحّدة؛ اللون والنقطة يعززان النص ولا يستبدلانه. */
export function StatusBadge({
  label,
  tone = "muted",
  className,
}: {
  label: string;
  tone?: StatusTone;
  className?: string;
}) {
  const toneClass = {
    success: "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
    warning: "bg-amber-500/12 text-amber-800 dark:text-amber-300",
    danger: "bg-destructive/10 text-destructive",
    info: "bg-primary/10 text-primary",
    muted: "bg-muted text-muted-foreground",
  }[tone];
  const dotClass = {
    success: "bg-emerald-600 dark:bg-emerald-400",
    warning: "bg-amber-600 dark:bg-amber-400",
    danger: "bg-destructive",
    info: "bg-primary",
    muted: "bg-muted-foreground/60",
  }[tone];

  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap",
        toneClass,
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", dotClass)} />
      {label}
    </span>
  );
}
