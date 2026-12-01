import { Boxes, ClipboardList, Package, RefreshCw, UsersRound } from "lucide-react";
import { ATTENTION_STATUSES, useAttentionOrders, useBoxStatusCounts, useOrderStatusCounts, useRefreshOverview, useStaffCounts } from "../hooks/useOverview";
import { AttentionOrdersTable } from "../components/AttentionOrdersTable";
import { BoxStatusChart } from "../components/BoxStatusChart";
import { ChartCard } from "../components/ChartCard";
import { OrderPipelineChart } from "../components/OrderPipelineChart";
import { useServices } from "@/features/services/hooks/useServices";
import { usePackages } from "@/features/packages/hooks/usePackages";
import { toApiError } from "@/shared/api";
import { overviewDataSource } from "@/shared/config/overviewDataSource";
import { servicesDataSource } from "@/shared/config/servicesDataSource";
import { packagesDataSource } from "@/shared/config/packagesDataSource";
import { PageHeader } from "@/shared/components/PageHeader";
import { Badge } from "@/shared/components/Badge";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";
import { StatCard } from "@/shared/components/StatCard";

const fmt = (v: number) => v.toLocaleString("ar-u-nu-latn");
const message = (e: unknown) => (e ? toApiError(e).message : undefined);

/** Cards → two charts (boxes, orders) → read-only list of orders that need review. */
export default function OverviewPage() {
  const orders = useOrderStatusCounts();
  const attention = useAttentionOrders();
  const staff = useStaffCounts();
  const boxes = useBoxStatusCounts();
  const services = useServices();
  const packages = usePackages({}); // Full Moving packages only
  const refresh = useRefreshOverview();

  const serviceList = services.data?.data ?? [];
  const packageList = packages.data?.data ?? [];
  const isMock = overviewDataSource === "mock" || servicesDataSource === "mock" || packagesDataSource === "mock";
  const busy = orders.isLoading || attention.isLoading || staff.isLoading || boxes.isLoading || services.isFetching;
  const value = (loading: boolean, v?: string) => (loading ? <Skeleton className="h-7 w-16" /> : (v ?? "—"));

  return (
    <div dir="rtl" className="flex min-w-0 flex-col gap-5 px-4 pb-6 sm:px-6 lg:gap-6 lg:px-8">
      <PageHeader
        flush
        title="مركز العمليات"
        description="ملخص للطلبات والصناديق والفريق والخدمات، وما يحتاج إلى مراجعة."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {isMock && <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-800">بيانات تجريبية</Badge>}
            <Button variant="outline" onClick={() => void refresh()} disabled={busy}>
              <RefreshCw className={busy ? "animate-spin" : ""} />تحديث
            </Button>
          </div>
        }
      />

      <section aria-label="ملخص" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ClipboardList} label="إجمالي الطلبات" value={value(orders.isLoading, orders.total === undefined ? undefined : fmt(orders.total))}
          hint={orders.isError ? "تعذّر التحميل" : undefined} />
        <StatCard icon={Boxes} label="عدد الصناديق" value={value(boxes.isLoading, boxes.total === undefined ? undefined : fmt(boxes.total))}
          hint={boxes.counts ? `متاحة: ${fmt(boxes.counts.AVAILABLE)}` : boxes.isError ? "تعذّر التحميل" : undefined} />
        <StatCard icon={UsersRound} label="الموظفون النشطون" value={value(staff.isLoading, staff.total === undefined ? undefined : fmt(staff.total))}
          hint={staff.isError ? "تعذّر التحميل" : undefined} />
        <StatCard icon={Package} label="الخدمات النشطة"
          value={value(services.isLoading, services.data ? `${fmt(serviceList.filter((s) => s.isActive).length)} من ${fmt(serviceList.length)}` : undefined)}
          hint={packages.data ? `باقات النقل الكامل النشطة: ${fmt(packageList.filter((p) => p.isActive).length)} من ${fmt(packageList.length)}` : undefined} />
      </section>

      <section aria-label="المخططات" className="grid min-w-0 gap-4 xl:grid-cols-2">
        <ChartCard title="الصناديق حسب الحالة" description="توزيع الصناديق في المخزون."
          isLoading={boxes.isLoading} error={message(boxes.error)} onRetry={boxes.refetch}
          emptyText={boxes.total === 0 ? "لا توجد صناديق مسجلة." : null} minHeight="min-h-[380px]">
          {boxes.counts && <BoxStatusChart counts={boxes.counts} total={boxes.total ?? 0} />}
        </ChartCard>
        <ChartCard title="الطلبات حسب المرحلة" description="عدد الطلبات في كل حالة، بترتيب دورة حياة الطلب."
          isLoading={orders.isLoading} error={message(orders.error)} onRetry={orders.refetch}
          emptyText={orders.total === 0 ? "لا توجد طلبات بعد." : null} minHeight="min-h-[380px]">
          {orders.counts && <OrderPipelineChart counts={orders.counts} />}
        </ChartCard>
      </section>

      <AttentionOrdersTable
        statuses={ATTENTION_STATUSES}
        rows={attention.rows}
        totals={orders.counts}
        isLoading={attention.isLoading}
        error={message(attention.error)}
        onRetry={attention.refetch}
      />
    </div>
  );
}
