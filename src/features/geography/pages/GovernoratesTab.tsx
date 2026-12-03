import { useState } from "react";
import { Landmark, Power, PowerOff } from "lucide-react";
import { useGovernorates, useUpdateGovernorate } from "../hooks/useGeography";
import { useUpdateParams } from "../hooks/useUpdateParams";
import { GovernorateStatusDialog } from "../components/GovernorateStatusDialog";
import { BooleanFilterSelect } from "../components/BooleanFilterSelect";
import { ActiveBadge } from "../components/StateBadge";
import { ALL_LIMIT } from "../constants";
import type { Governorate } from "../types";
import { toApiError } from "@/shared/api";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/Table";

export function GovernoratesTab() {
  const { searchParams, updateParams } = useUpdateParams();
  const statusParam = searchParams.get("status") ?? "";
  const isActive = statusParam === "true" ? true : statusParam === "false" ? false : undefined;

  // ~14 governorates: one request with the maximum limit, no pager.
  const query = useGovernorates({ isActive, limit: ALL_LIMIT });
  const update = useUpdateGovernorate();
  const [target, setTarget] = useState<Governorate | null>(null);
  const rows = query.data?.data ?? [];

  const confirm = async (next: boolean) => {
    if (!target) return;
    await update.mutateAsync({ id: target.id, isActive: next });
    setTarget(null);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          المحافظات مرجع ثابت: يمكن تفعيلها أو تعطيلها فقط، ولا تُحذف.
        </p>
        <div className="w-full sm:max-w-48">
          <BooleanFilterSelect
            value={statusParam}
            onChange={(value) => updateParams({ status: value || null })}
            placeholder="كل الحالات"
            trueLabel="مفعّلة"
            falseLabel="معطّلة"
            aria-label="تصفية حسب الحالة"
          />
        </div>
      </div>

      {query.isLoading ? (
        <div className="space-y-3 rounded-xl border border-border/70 bg-card/70 p-5">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-12 w-full" />
          ))}
        </div>
      ) : query.isError ? (
        <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
          <p className="font-semibold text-destructive">{toApiError(query.error).message}</p>
          <Button variant="outline" onClick={() => void query.refetch()}>إعادة المحاولة</Button>
        </div>
      ) : rows.length === 0 ? (
        <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
          <Landmark className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            {statusParam ? "لا توجد محافظات بهذه الحالة." : "لا توجد محافظات."}
          </p>
          {statusParam && (
            <Button variant="outline" onClick={() => updateParams({ status: null })}>
              مسح الفلتر
            </Button>
          )}
        </div>
      ) : (
        <section
          aria-label="جدول المحافظات"
          aria-busy={query.isPlaceholderData}
          className={`overflow-hidden rounded-xl border border-border/70 bg-card/75 transition-opacity ${
            query.isPlaceholderData ? "opacity-60" : ""
          }`}
        >
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="min-w-48 text-right">المحافظة</TableHead>
                <TableHead className="min-w-24 text-right">الرمز</TableHead>
                <TableHead className="min-w-32 text-right">الحالة</TableHead>
                <TableHead className="w-40 text-center">
                  <span className="sr-only">إجراءات</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((item, index) => (
                <TableRow
                  key={item.id}
                  className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:fill-mode-both"
                  style={{ animationDelay: `${index * 25}ms` }}
                >
                  <TableCell className="py-3 font-semibold">{item.name}</TableCell>
                  <TableCell dir="ltr" className="text-end text-sm text-muted-foreground">
                    {item.code}
                  </TableCell>
                  <TableCell>
                    <ActiveBadge active={item.isActive} />
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label={`${item.isActive ? "تعطيل" : "تفعيل"} محافظة ${item.name}`}
                      onClick={() => setTarget(item)}
                    >
                      {item.isActive ? <PowerOff /> : <Power />}
                      {item.isActive ? "تعطيل" : "تفعيل"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}

      {target && (
        <GovernorateStatusDialog
          key={`gov-${target.id}`}
          governorate={target}
          onConfirm={confirm}
          onClose={() => setTarget(null)}
        />
      )}
    </>
  );
}
