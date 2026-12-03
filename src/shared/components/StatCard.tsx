import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent } from "@/shared/components/Card";

type Props = {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  tone?: "default" | "success" | "muted";
};

/** بطاقة إحصائية بمقاس ثابت — كل البطاقات بنفس الصف بنفس الارتفاع. */
export function StatCard({ label, value, hint, icon: Icon, tone = "default" }: Props) {
  const iconTone = {
    default: "bg-primary/8 text-primary",
    success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    muted: "bg-muted text-muted-foreground",
  }[tone];

  return (
    <Card className="h-full border-border/70 py-0 shadow-none">
      <CardContent className="flex h-full min-h-24 items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <div className="mt-1 truncate text-2xl font-semibold tabular-nums">{value}</div>
          {hint && <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>}
        </div>
        {Icon && (
          <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-xl ${iconTone}`}>
            <Icon className="size-5" />
          </span>
        )}
      </CardContent>
    </Card>
  );
}
