import { Cell, Pie, PieChart } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/shared/components/Chart";
import { ORDER_STATUSES, type OrderStatus } from "../api/overview.types";
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from "../lib/orderStatus";

const config = Object.fromEntries(
  ORDER_STATUSES.map((s) => [s, { label: ORDER_STATUS_LABELS[s], color: ORDER_STATUS_COLORS[s] }]),
) satisfies ChartConfig;
const num = (v: number) => v.toLocaleString("ar-u-nu-latn");

/** Orders of the period by actual status. Zero-count statuses are left out of the ring and the legend. */
export function OrderStatusDonut({ counts, total }: { counts: Record<OrderStatus, number>; total: number }) {
  const rows = ORDER_STATUSES.map((status) => ({ status, count: counts[status] })).filter((r) => r.count > 0).sort((a, b) => b.count - a.count);
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[11rem_minmax(0,1fr)] xl:grid-cols-1 2xl:grid-cols-[11rem_minmax(0,1fr)]">
      <div className="relative mx-auto size-44">
        <ChartContainer config={config} className="size-full aspect-auto">
          <PieChart>
            <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="status" hideLabel />} />
            <Pie data={rows} dataKey="count" nameKey="status" innerRadius={56} outerRadius={84} paddingAngle={2} stroke="var(--card)" strokeWidth={2}>
              {rows.map((r) => <Cell key={r.status} fill={ORDER_STATUS_COLORS[r.status]} />)}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-2xl leading-none font-semibold tabular-nums">{num(total)}</span>
          <span className="mt-1 text-xs text-muted-foreground">طلب</span>
        </div>
      </div>
      <ul className="grid gap-x-4 gap-y-1.5 sm:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-1">
        {rows.map((r) => (
          <li key={r.status} className="flex min-w-0 items-center gap-2 text-xs">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: ORDER_STATUS_COLORS[r.status] }} />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{ORDER_STATUS_LABELS[r.status]}</span>
            <span className="font-semibold tabular-nums">{num(r.count)}</span>
            <span className="w-9 text-end text-muted-foreground tabular-nums">{Math.round((r.count / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
