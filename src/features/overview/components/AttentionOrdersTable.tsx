import { CheckCircle2 } from "lucide-react";
import type { OrderRow, OrderStatus } from "../api/overview.types";
import { STATUS_LABEL } from "./orderStatusMeta";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/Card";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/Table";

type Props = {
  rows?: OrderRow[];
  /** Full counts per attention status (ADM-049 meta.total), shown as a summary above the rows. */
  totals?: Partial<Record<OrderStatus, number>>;
  statuses: readonly OrderStatus[];
  isLoading: boolean;
  error?: string;
  onRetry: () => void;
};

const date = new Intl.DateTimeFormat("ar-u-nu-latn", { dateStyle: "medium", timeStyle: "short" });
const fmtDate = (v: string | null) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime()) ? date.format(d) : "—";
};

/**
 * Read-only view of orders that are waiting on someone. Deliberately has no row actions:
 * admins only look; reviewing/deciding happens in the operations workflow (ADM-049 is "قراءة لا تجاوز للـworkflow").
 */
export function AttentionOrdersTable({ rows, totals, statuses, isLoading, error, onRetry }: Props) {
  return (
    <Card className="min-w-0 border-border/70 shadow-none">
      <CardHeader>
        <CardTitle className="text-base">طلبات مهمة تحتاج إلى مراجعة</CardTitle>
        <CardDescription>للاطلاع فقط: طلبات بانتظار معاينة أو موافقة أو فحص إرجاع. المراجعة تتم من فريق العمليات.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton role="status" aria-label="جارٍ التحميل" className="h-48 w-full rounded-xl" />
        ) : error ? (
          <div role="alert" className="grid min-h-40 place-items-center gap-3 text-center">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" onClick={onRetry}>إعادة المحاولة</Button>
          </div>
        ) : !rows || rows.length === 0 ? (
          <div className="grid min-h-40 place-items-center gap-2 text-center text-sm text-muted-foreground">
            <CheckCircle2 aria-hidden="true" className="size-7 text-emerald-600" />
            لا توجد طلبات تنتظر مراجعة حالياً.
          </div>
        ) : (
          <>
            <ul className="flex flex-wrap gap-2 text-sm" aria-label="عدد الطلبات لكل حالة">
              {statuses.map((s) => (
                <li key={s} className="rounded-full border px-3 py-1">
                  {STATUS_LABEL[s]} <span className="font-semibold tabular-nums">{(totals?.[s] ?? 0).toLocaleString("ar-u-nu-latn")}</span>
                </li>
              ))}
            </ul>
            <div className="overflow-hidden rounded-xl border border-border/70">
              <Table className="min-w-[480px] table-fixed">
                <caption className="sr-only">الطلبات التي تحتاج إلى مراجعة</caption>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead scope="col" className="w-[36%] text-start">رقم الطلب</TableHead>
                    <TableHead scope="col" className="w-[30%] text-start">الحالة</TableHead>
                    <TableHead scope="col" className="w-[34%] text-start">آخر تحديث</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow key={`${r.status}-${r.id}`} className="h-12">
                      <TableCell className="px-4 font-mono text-sm" dir="ltr">{r.orderNumber || "—"}</TableCell>
                      <TableCell className="px-4">{STATUS_LABEL[r.status]}</TableCell>
                      <TableCell className="px-4 text-muted-foreground tabular-nums">{fmtDate(r.updatedAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
