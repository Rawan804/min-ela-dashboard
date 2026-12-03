import { useState } from "react";
import type { AttentionGroup } from "../api/overview.types";
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS, orderServiceLabel, serviceNameMap } from "../lib/orderStatus";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/Table";
import type { EntityId } from "@/shared/api";

const num = (v: number) => v.toLocaleString("ar-u-nu-latn");
const rtf = new Intl.RelativeTimeFormat("ar-u-nu-latn", { numeric: "always", style: "long" });

/** "منذ 3 أيام" from an ISO timestamp. */
function ago(iso: string) {
  const diff = Date.now() - Date.parse(iso);
  if (Number.isNaN(diff)) return "—";
  const minutes = Math.round(diff / 60_000);
  if (minutes < 60) return rtf.format(-Math.max(minutes, 1), "minute");
  const hours = Math.round(minutes / 60);
  if (hours < 24) return rtf.format(-hours, "hour");
  return rtf.format(-Math.round(hours / 24), "day");
}

/**
 * Orders waiting for a step (inspection / approval / return inspection). Tabs show the real total per status
 * (`meta.total`); the table shows the first page the server returned for the selected status. No ordering is
 * claimed beyond "last update", because the list endpoint documents no sort parameter.
 */
export function AttentionOrders({ groups, services }: { groups: AttentionGroup[]; services: Array<{ id: EntityId; nameAr: string }> }) {
  const firstWithOrders = groups.find((g) => g.total > 0)?.status ?? groups[0]?.status;
  const [selected, setSelected] = useState(firstWithOrders);
  const active = groups.find((g) => g.status === selected) ?? groups[0];
  const names = serviceNameMap(services);
  const rows = [...(active?.rows ?? [])].sort((a, b) => Date.parse(a.updatedAt) - Date.parse(b.updatedAt));

  return (
    <div className="space-y-3">
      <div role="tablist" aria-label="حالات الطلبات التي تحتاج متابعة" className="grid gap-2 sm:grid-cols-3">
        {groups.map((g) => {
          const on = g.status === active?.status;
          return (
            <button
              key={g.status}
              role="tab"
              type="button"
              aria-selected={on}
              onClick={() => setSelected(g.status)}
              className={"flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-start transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring " + (on ? "border-primary/40 bg-primary/5" : "hover:bg-muted/60")}
            >
              <span className="flex min-w-0 items-center gap-2 text-sm">
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: ORDER_STATUS_COLORS[g.status] }} />
                <span className="truncate">{ORDER_STATUS_LABELS[g.status]}</span>
              </span>
              <span className="text-lg font-semibold tabular-nums">{num(g.total)}</span>
            </button>
          );
        })}
      </div>

      {rows.length === 0 ? (
        <div className="grid h-40 place-items-center rounded-lg border border-dashed text-sm text-muted-foreground">لا توجد طلبات بهذه الحالة حالياً.</div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border/70">
          <Table className="table-fixed">
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="px-3 text-start">رقم الطلب</TableHead>
                <TableHead className="px-3 text-start">الخدمة</TableHead>
                <TableHead className="px-3 text-end">آخر تحديث</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((o) => (
                <TableRow key={o.id} className="h-11">
                  <TableCell className="px-3 font-mono text-xs" dir="ltr"><span className="block text-end">{o.orderNumber}</span></TableCell>
                  <TableCell className="truncate px-3">{orderServiceLabel(o, names)}</TableCell>
                  <TableCell className="px-3 text-end text-muted-foreground">{ago(o.updatedAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {active && active.total > rows.length && (
        <p className="text-xs text-muted-foreground">يعرض {num(rows.length)} من {num(active.total)} طلب. الأقدم تحديثاً أولاً ضمن العينة المعروضة.</p>
      )}
    </div>
  );
}
