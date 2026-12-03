import { Cell, Pie, PieChart } from "recharts";
import { BOX_STATUSES, type BoxStatus } from "../api/overview.types";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/shared/components/Chart";

/** Arabic display labels for box_status_enum (UI text only). */
export const BOX_STATUS_LABEL: Record<BoxStatus, string> = {
  AVAILABLE: "متاح",
  ASSIGNED: "مخصص",
  DELIVERED: "تم التسليم",
  PENDING_INSPECTION: "بانتظار الفحص",
  DAMAGED: "تالف",
  UNDER_MAINTENANCE: "قيد الصيانة",
  MISSING: "مفقود",
  RETIRED: "خارج الخدمة",
};

const COLOR: Record<BoxStatus, string> = {
  AVAILABLE: "var(--chart-3)",
  ASSIGNED: "var(--chart-1)",
  DELIVERED: "var(--chart-4)",
  PENDING_INSPECTION: "var(--chart-2)",
  DAMAGED: "var(--destructive)",
  UNDER_MAINTENANCE: "var(--primary)",
  MISSING: "var(--chart-5)",
  RETIRED: "var(--muted-foreground)",
};

const config = { count: { label: "الصناديق" } } satisfies ChartConfig;
const fmt = (v: number) => v.toLocaleString("ar-u-nu-latn");

export function BoxStatusChart({ counts, total }: { counts: Record<BoxStatus, number>; total: number }) {
  const data = BOX_STATUSES.map((status) => ({ status, label: BOX_STATUS_LABEL[status], count: counts[status] }));
  return (
    <div className="grid gap-4">
      <div className="relative mx-auto w-full max-w-[240px]">
        <ChartContainer config={config} className="h-[220px] w-full aspect-auto">
          <PieChart>
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="label" />} />
            <Pie data={data.filter((d) => d.count > 0)} dataKey="count" nameKey="label" innerRadius={62} outerRadius={92} paddingAngle={3} stroke="var(--card)" strokeWidth={3}>
              {data.filter((d) => d.count > 0).map((d) => <Cell key={d.status} fill={COLOR[d.status]} />)}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-2xl font-semibold tabular-nums">{fmt(total)}</span>
          <span className="text-xs text-muted-foreground">صندوق</span>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        {data.map((d) => (
          <li key={d.status} className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: COLOR[d.status] }} />
            <span className="font-medium tabular-nums">{fmt(d.count)}</span>
            <span className="truncate text-muted-foreground">{d.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
