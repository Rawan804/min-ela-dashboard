import { cn } from "cn";

/** حالة نشط / غير نشط — بنقطة + نص (الحالة ما تعتمد على اللون لحاله). */
export function StatusBadge({ active, className }: { active: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
        active
          ? "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300"
          : "bg-muted text-muted-foreground",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", active ? "bg-emerald-600 dark:bg-emerald-400" : "bg-muted-foreground/60")}
      />
      {active ? "نشطة" : "غير نشطة"}
    </span>
  );
}
