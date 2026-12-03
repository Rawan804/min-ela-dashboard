import { Building2, Truck, Users, type LucideIcon } from "lucide-react";
import type { ReadinessItem } from "../api/overview.types";

const META: Record<ReadinessItem["key"], { label: string; unit: string; icon: LucideIcon }> = {
  vehicles: { label: "المركبات", unit: "نشطة", icon: Truck },
  teams: { label: "الفرق", unit: "نشطة", icon: Users },
  warehouses: { label: "المستودعات", unit: "نشطة", icon: Building2 },
};
const num = (v: number) => v.toLocaleString("ar-u-nu-latn");

/** Active resources out of all registered ones (status / isActive filters of the admin list endpoints). */
export function ResourceReadiness({ items }: { items: ReadinessItem[] }) {
  return (
    <ul className="space-y-4">
      {items.map(({ key, ready, total }) => {
        const { label, unit, icon: Icon } = META[key];
        const pct = total > 0 ? Math.round((ready / total) * 100) : 0;
        return (
          <li key={key} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2 font-medium"><Icon aria-hidden="true" className="size-4 text-muted-foreground" />{label}</span>
              <span className="tabular-nums text-muted-foreground"><span className="font-semibold text-foreground">{num(ready)}</span> {unit} من {num(total)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${label}: ${pct}% ${unit}`}>
              <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
