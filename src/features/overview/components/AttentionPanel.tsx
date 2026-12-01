import { Link } from "react-router-dom";
import { ArrowLeft, ClipboardCheck, PackageX, Search, ThumbsUp, Undo2, type LucideIcon } from "lucide-react";
import type { OrderStatus } from "../api/overview.types";
import { STATUS_LABEL } from "./orderStatusMeta";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/Card";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";
import { cn } from "cn";

type Item = { key: string; label: string; hint: string; icon: LucideIcon; count?: number; href?: string };

type Props = {
  orders: { counts?: Record<OrderStatus, number>; isLoading: boolean; isError: boolean; message?: string; onRetry: () => void };
  inactiveServices?: number;
  inactivePackages?: number;
};

const fmt = (v: number) => v.toLocaleString("ar-u-nu-latn");

/**
 * Replaces the old "تحتاج إلى انتباهك" card (which listed mock box-retirement requests).
 * Order tiles are ADM-049 counts for the three statuses that wait on someone; catalog tiles are the
 * inactive services/packages from the admin lists and link to the pre-filtered pages.
 */
export function AttentionPanel({ orders, inactiveServices, inactivePackages }: Props) {
  const c = orders.counts;
  const items: Item[] = [
    { key: "ai", label: STATUS_LABEL.AWAITING_INSPECTION, hint: "طلبات تنتظر معاينة", icon: Search, count: c?.AWAITING_INSPECTION },
    { key: "aa", label: STATUS_LABEL.AWAITING_APPROVAL, hint: "طلبات لم تُعتمد بعد", icon: ThumbsUp, count: c?.AWAITING_APPROVAL },
    { key: "ri", label: STATUS_LABEL.RETURN_INSPECTION, hint: "طلبات في مرحلة فحص الإرجاع", icon: Undo2, count: c?.RETURN_INSPECTION },
    { key: "is", label: "خدمات غير نشطة", hint: "غير ظاهرة للعملاء حالياً", icon: PackageX, count: inactiveServices, href: "/services?status=inactive" },
    { key: "ip", label: "باقات غير نشطة", hint: "غير ظاهرة للعملاء حالياً", icon: ClipboardCheck, count: inactivePackages, href: "/packages?status=inactive" },
  ];

  return (
    <Card className="border-border/70 shadow-none">
      <CardHeader>
        <CardTitle className="text-base">قائمة المتابعة</CardTitle>
        <CardDescription>طلبات تنتظر قراراً أو إجراءً، وعناصر كتالوج غير مفعّلة.</CardDescription>
      </CardHeader>
      <CardContent>
        {orders.isError && (
          <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <span>تعذّر تحميل أعداد الطلبات: {orders.message}</span>
            <Button size="sm" variant="outline" onClick={orders.onRetry}>إعادة المحاولة</Button>
          </div>
        )}
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {items.map(({ key, label, hint, icon: Icon, count, href }) => {
            const loading = count === undefined && (key === "is" || key === "ip" ? true : orders.isLoading);
            const hot = (count ?? 0) > 0 && !href;
            const body = (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className={cn("grid size-8 place-items-center rounded-lg", hot ? "bg-[var(--chart-2)]/12 text-[var(--chart-2)]" : "bg-muted text-muted-foreground")}>
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  {href && <ArrowLeft aria-hidden="true" className="size-4 text-muted-foreground" />}
                </div>
                <p className="mt-3 text-2xl font-semibold tabular-nums">
                  {loading ? <Skeleton className="h-7 w-10" /> : count === undefined ? "—" : fmt(count)}
                </p>
                <p className="mt-1 text-sm font-medium">{label}</p>
                <p className="text-xs text-muted-foreground">{count === 0 ? "لا يوجد" : hint}</p>
              </>
            );
            return (
              <li key={key}>
                {href ? (
                  <Link to={href} className="block h-full rounded-xl border p-4 transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring">{body}</Link>
                ) : (
                  <div className="h-full rounded-xl border p-4">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
