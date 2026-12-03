import { Bar, BarChart, Cell, LabelList, XAxis, YAxis } from "recharts";
import { ORDER_STATUSES, type OrderStatus } from "../api/overview.types";
import { GROUP_META, STATUS_GROUP, STATUS_LABEL, type StatusGroup } from "./orderStatusMeta";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/shared/components/Chart";

const config = { count: { label: "الطلبات" } } satisfies ChartConfig;

/** Horizontal bars, one per order status in lifecycle order; colour = stage group (legend below). */
export function OrderPipelineChart({ counts }: { counts: Record<OrderStatus, number> }) {
  const data = ORDER_STATUSES.map((status) => ({ status, label: STATUS_LABEL[status], count: counts[status], fill: GROUP_META[STATUS_GROUP[status]].color }));
  const groups = Object.keys(GROUP_META) as StatusGroup[];
  return (
    <div>
      {/* LTR plot area keeps Recharts' axes predictable; labels are still Arabic text. */}
      <div dir="ltr">
        <ChartContainer config={config} className="h-[300px] w-full aspect-auto">
          <BarChart data={data} layout="vertical" margin={{ left: 0, right: 32, top: 4, bottom: 4 }} accessibilityLayer>
            <YAxis type="category" dataKey="label" width={104} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} interval={0} />
            <XAxis type="number" hide allowDecimals={false} />
            <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.5 }} content={<ChartTooltipContent hideLabel nameKey="label" />} />
            <Bar dataKey="count" radius={4} barSize={18}>
              {data.map((d) => <Cell key={d.status} fill={d.fill} />)}
              <LabelList dataKey="count" position="right" className="fill-foreground text-xs tabular-nums" />
            </Bar>
          </BarChart>
        </ChartContainer>
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="دليل الألوان">
        {groups.map((g) => (
          <li key={g} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ backgroundColor: GROUP_META[g].color }} />
            {GROUP_META[g].label}
          </li>
        ))}
      </ul>
    </div>
  );
}
