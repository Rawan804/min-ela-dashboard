import { Cell, Pie, PieChart } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/shared/components/Chart";

export type ServiceSlice = { id: string; name: string; count: number };

const colors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const config = { count: { label: "الطلبات" } } satisfies ChartConfig;
const fmt = (v: number) => v.toLocaleString("ar-u-nu-latn");

/** Share of all orders per service. Slice colours repeat after five services (the palette's size). */
export function OrdersByServiceChart({ slices }: { slices: ServiceSlice[] }) {
  const total = slices.reduce((n, s) => n + s.count, 0);
  return (
    <div className="grid gap-4">
      <div className="relative mx-auto w-full max-w-[240px]">
        <ChartContainer config={config} className="h-[220px] w-full aspect-auto">
          <PieChart>
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="name" />} />
            <Pie data={slices} dataKey="count" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={3} stroke="var(--card)" strokeWidth={3}>
              {slices.map((s, i) => <Cell key={s.id} fill={colors[i % colors.length]} />)}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-2xl font-semibold tabular-nums">{fmt(total)}</span>
          <span className="text-xs text-muted-foreground">طلب</span>
        </div>
      </div>
      <ul className="grid gap-2 text-sm">
        {slices.map((s, i) => (
          <li key={s.id} className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
            <span className="min-w-0 flex-1 truncate">{s.name}</span>
            <span className="font-medium tabular-nums">{fmt(s.count)}</span>
            <span className="w-10 text-end text-xs text-muted-foreground tabular-nums">{total ? Math.round((s.count / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
