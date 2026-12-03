import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/shared/components/Chart";
import type { TrendPoint } from "../api/overview.types";

const config = { count: { label: "الطلبات", color: "var(--chart-2)" } } satisfies ChartConfig;
const short = new Intl.DateTimeFormat("ar-u-nu-latn", { day: "numeric", month: "short" });
const num = (v: number) => v.toLocaleString("ar-u-nu-latn");

const parse = (iso: string) => new Date(iso);

function bucketLabel(p: TrendPoint) {
  const [s, e] = [parse(p.start), parse(p.end)];
  return s.toDateString() === e.toDateString() ? short.format(s) : `${short.format(s)} – ${short.format(e)}`;
}

/** Orders created per time bucket (series direction follows the RTL page: oldest on the right). */
export function OrdersTrendChart({ data }: { data: TrendPoint[] }) {
  const rows = data.map((p) => ({ axis: short.format(parse(p.start)), full: bucketLabel(p), count: p.count }));
  return (
    <ChartContainer config={config} className="h-64 w-full aspect-auto" role="img" aria-label="عدد الطلبات خلال الفترة المختارة">
      <AreaChart data={rows} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-count)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--color-count)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="axis" reversed tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
        <YAxis orientation="right" allowDecimals={false} tickLine={false} axisLine={false} width={32} tickFormatter={num} />
        <ChartTooltip
          cursor={{ strokeDasharray: "3 3" }}
          content={({ active, payload }) =>
            active && payload?.length ? (
              <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md" dir="rtl">
                <p className="font-medium">{payload[0].payload.full}</p>
                <p className="mt-1 text-muted-foreground">الطلبات: <span className="font-semibold tabular-nums text-foreground">{num(Number(payload[0].value))}</span></p>
              </div>
            ) : null
          }
        />
        <Area dataKey="count" type="monotone" stroke="var(--color-count)" strokeWidth={2.5} fill="url(#trendFill)" dot={{ r: 3, fill: "var(--card)", strokeWidth: 2 }} activeDot={{ r: 5 }} />
      </AreaChart>
    </ChartContainer>
  );
}
