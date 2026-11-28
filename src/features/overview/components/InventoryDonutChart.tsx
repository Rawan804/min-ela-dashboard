import { Cell, Pie, PieChart } from "recharts";
import type { BoxStatus } from "@/shared/types";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/shared/components/Chart";

const chartColors: Record<BoxStatus, string> = {
  AVAILABLE: "var(--chart-1)",
  ASSIGNED: "var(--chart-2)",
  DELIVERED: "var(--chart-3)",
  PENDING_INSPECTION: "var(--chart-4)",
  MISSING: "var(--chart-5)",
  DAMAGED: "var(--destructive)",
  UNDER_MAINTENANCE: "var(--primary)",
  RETIRED: "var(--muted-foreground)",
};

const chartConfig = {
  AVAILABLE: { label: "متاح", color: chartColors.AVAILABLE },
  ASSIGNED: { label: "مخصص", color: chartColors.ASSIGNED },
  DELIVERED: { label: "تم التسليم", color: chartColors.DELIVERED },
  PENDING_INSPECTION: { label: "بانتظار الفحص", color: chartColors.PENDING_INSPECTION },
  MISSING: { label: "مفقود", color: chartColors.MISSING },
  DAMAGED: { label: "تالف", color: chartColors.DAMAGED },
  UNDER_MAINTENANCE: { label: "قيد الصيانة", color: chartColors.UNDER_MAINTENANCE },
  RETIRED: { label: "خارج الخدمة", color: chartColors.RETIRED },
} satisfies ChartConfig;

export function InventoryDonutChart({
  counts,
  total,
  labels,
}: {
  counts: Record<BoxStatus, number>;
  total: number;
  labels: Record<BoxStatus, string>;
}) {
  const chartData = Object.entries(counts).map(([status, count]) => ({
    status: status as BoxStatus,
    count,
  }));

  return (
    <>
      <div className="relative mx-auto w-full max-w-[280px]">
        <ChartContainer config={chartConfig} className="h-[250px] w-full aspect-auto">
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent nameKey="status" hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="count"
              nameKey="status"
              innerRadius={67}
              outerRadius={98}
              paddingAngle={3}
              stroke="var(--card)"
              strokeWidth={3}
            >
              {chartData.map((item) => (
                <Cell key={item.status} fill={chartColors[item.status]} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-3xl font-semibold tabular-nums">{total}</span>
          <span className="text-xs text-muted-foreground">صندوق</span>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-3">
        {Object.entries(counts).map(([status, count]) => {
          const boxStatus = status as BoxStatus;
          return (
           <div key={boxStatus} className="flex min-w-0 items-center gap-2 text-xs">
  <span
    className="size-2.5 shrink-0 rounded-full"
    style={{ backgroundColor: chartColors[boxStatus] }}
  />
    <span className="font-medium tabular-nums">
    {count}
  </span>
  <span className="truncate text-muted-foreground">
    {labels[boxStatus]}
  </span>

</div>
          );
        })}
      </div>
    </>
  );
}

export default InventoryDonutChart;
