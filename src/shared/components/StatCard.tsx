import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent } from "@/shared/components/Card";

type Props = {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
};

/** بطاقة إحصائية بمقاس ثابت — كل البطاقات بنفس الصف بنفس الارتفاع. */
export function StatCard({ label, value, hint, icon: Icon }: Props) {
  return (
    <Card className="h-full border-border/70 py-0 shadow-none">
      <CardContent className="flex h-full min-h-24 items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 truncate text-2xl font-semibold tabular-nums">{value}</p>
          {hint && <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>}
        </div>
        {Icon && (
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/8 text-primary">
            <Icon className="size-5" />
          </span>
        )}
      </CardContent>
    </Card>
  );
}
