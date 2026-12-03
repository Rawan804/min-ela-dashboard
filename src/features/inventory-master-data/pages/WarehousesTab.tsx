import { useMemo, useState } from "react";
import { ChevronLeft, Plus, Warehouse as WarehouseIcon } from "lucide-react";
import { Button } from "@/shared/components/Button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/Table";
import { ListEmpty, ListError, ListSkeleton } from "../components/ListStates";
import { Pager } from "../components/Pager";
import { SelectField } from "../components/SelectField";
import { ActiveBadge } from "../components/StateBadge";
import { WarehouseDetailsDialog } from "../components/WarehouseDetailsDialog";
import { WarehouseFormDialog, type WarehouseFormValues } from "../components/WarehouseFormDialog";
import { WarehouseStatusDialog } from "../components/WarehouseStatusDialog";
import { PAGE_SIZE } from "../constants";
import { useAreaRefs, useCreateWarehouse, useUpdateWarehouse, useWarehouses } from "../hooks/useInventory";
import { useUpdateParams } from "../hooks/useUpdateParams";
import type { UpdateWarehouseRequest, Warehouse } from "../types";

type Active = { mode: "details" | "edit" | "status"; warehouse: Warehouse } | { mode: "create" } | null;

export function WarehousesTab() {
  const { searchParams, updateParams } = useUpdateParams();
  const status = searchParams.get("status") ?? "";
  const areaId = searchParams.get("area") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const query = useWarehouses({
    isActive: status === "true" ? true : status === "false" ? false : undefined,
    areaId: areaId || undefined,
    page,
    limit: PAGE_SIZE,
  });
  const areas = useAreaRefs();
  const create = useCreateWarehouse();
  const update = useUpdateWarehouse();
  const [active, setActive] = useState<Active>(null);

  const areaNames = useMemo(() => new Map((areas.data ?? []).map((a) => [a.id, a.name])), [areas.data]);
  const areaNameOf = (w: Warehouse) => areaNames.get(w.areaId) ?? "—";
  const rows = query.data?.data ?? [];
  const totalPages = Math.max(1, query.data?.meta.totalPages ?? 1);
  const hasFilters = Boolean(status || areaId);
  const close = () => setActive(null);

  const saveNew = async (v: WarehouseFormValues, idempotencyKey: string) => {
    await create.mutateAsync({
      idempotencyKey,
      input: {
        code: v.code,
        name: v.name.trim(),
        areaId: v.areaId,
        addressLine: v.addressLine.trim(),
        latitude: Number(v.latitude),
        longitude: Number(v.longitude),
        isActive: v.isActive,
      },
    });
  };

  const saveEdit = (warehouse: Warehouse) => async (v: WarehouseFormValues) => {
    // Only the fields that changed are sent, plus the required reason.
    const input: UpdateWarehouseRequest = { reason: v.reason.trim() };
    if (v.name.trim() !== warehouse.name) input.name = v.name.trim();
    if (v.areaId !== warehouse.areaId) input.areaId = v.areaId;
    if (v.addressLine.trim() !== warehouse.addressLine) input.addressLine = v.addressLine.trim();
    if (Number(v.latitude) !== warehouse.latitude) input.latitude = Number(v.latitude);
    if (Number(v.longitude) !== warehouse.longitude) input.longitude = Number(v.longitude);
    if (Object.keys(input).length === 1) return;
    await update.mutateAsync({ id: warehouse.id, input });
  };

  const addButton = (
    <Button onClick={() => setActive({ mode: "create" })}>
      <Plus />
      إنشاء مستودع
    </Button>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-[12rem_12rem]">
          <SelectField value={status} onChange={(v) => updateParams({ status: v || null, page: null })}
            placeholder="كل الحالات" aria-label="تصفية حسب الحالة"
            options={[{ value: "true", label: "مفعّل" }, { value: "false", label: "معطّل" }]} />
          <SelectField value={areaId} onChange={(v) => updateParams({ area: v || null, page: null })}
            placeholder="كل الأحياء" aria-label="تصفية حسب الحي" loading={areas.isLoading}
            options={(areas.data ?? []).map((a) => ({ value: a.id, label: a.name }))} />
        </div>
        {addButton}
      </div>

      {query.isLoading ? (
        <ListSkeleton />
      ) : query.isError ? (
        <ListError error={query.error} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <ListEmpty
          icon={WarehouseIcon}
          text={hasFilters ? "لا توجد مستودعات تطابق التصفية." : "لا توجد مستودعات حتى الآن."}
          action={hasFilters ? (
            <Button variant="outline" onClick={() => updateParams({ status: null, area: null, page: null })}>مسح الفلاتر</Button>
          ) : addButton}
        />
      ) : (
        <section aria-label="جدول المستودعات" aria-busy={query.isPlaceholderData}
          className={`overflow-hidden rounded-xl border border-border/70 bg-card/75 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="min-w-52 text-right">المستودع</TableHead>
                <TableHead className="min-w-28 text-right">الرمز</TableHead>
                <TableHead className="min-w-28 text-right">الحي</TableHead>
                <TableHead className="min-w-24 text-right">الحالة</TableHead>
                <TableHead className="w-10"><span className="sr-only">التفاصيل</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((w) => (
                <TableRow key={w.id} className="group cursor-pointer" onClick={() => setActive({ mode: "details", warehouse: w })}>
                  <TableCell className="py-3">
                    <button type="button" className="text-right font-semibold outline-none focus-visible:underline">{w.name}</button>
                    <p className="max-w-72 truncate text-xs text-muted-foreground">{w.addressLine}</p>
                  </TableCell>
                  <TableCell dir="ltr" className="text-end text-sm text-muted-foreground">{w.code}</TableCell>
                  <TableCell className="text-sm">{areaNameOf(w)}</TableCell>
                  <TableCell><ActiveBadge active={w.isActive} /></TableCell>
                  <TableCell>
                    <ChevronLeft aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-hover:-translate-x-1" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {totalPages > 1 && (
            <Pager page={page} totalPages={totalPages} busy={query.isPlaceholderData}
              onPage={(next) => updateParams({ page: next > 1 ? String(next) : null })} />
          )}
        </section>
      )}

      {active?.mode === "create" && (
        <WarehouseFormDialog areas={areas.data ?? []} areasLoading={areas.isLoading} onSubmit={saveNew} onClose={close} />
      )}
      {active?.mode === "details" && (
        <WarehouseDetailsDialog
          warehouse={active.warehouse}
          areaName={areaNameOf(active.warehouse)}
          onEdit={() => setActive({ mode: "edit", warehouse: active.warehouse })}
          onToggle={() => setActive({ mode: "status", warehouse: active.warehouse })}
          onClose={close}
        />
      )}
      {active?.mode === "edit" && (
        <WarehouseFormDialog warehouse={active.warehouse} areas={areas.data ?? []} areasLoading={areas.isLoading}
          onSubmit={saveEdit(active.warehouse)} onClose={close} />
      )}
      {active?.mode === "status" && (
        <WarehouseStatusDialog
          warehouse={active.warehouse}
          onConfirm={async (isActive, reason) => {
            await update.mutateAsync({ id: active.warehouse.id, input: { isActive, reason } });
          }}
          onClose={close}
        />
      )}
    </>
  );
}
