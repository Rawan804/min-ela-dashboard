import { useState } from "react";
import { Pencil, Plus, Power, PowerOff, TriangleAlert } from "lucide-react";
import { Button } from "@/shared/components/Button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/Table";
import { ListEmpty, ListError, ListSkeleton } from "../components/ListStates";
import { Pager } from "../components/Pager";
import { ReasonFormDialog, type ReasonFormValues } from "../components/ReasonFormDialog";
import { SelectField } from "../components/SelectField";
import { ActiveBadge, ReasonTypeBadge } from "../components/StateBadge";
import { PAGE_SIZE, REASON_TYPE_LABELS } from "../constants";
import { useCreateDamageReason, useDamageReasons, useUpdateDamageReason } from "../hooks/useInventory";
import { useUpdateParams } from "../hooks/useUpdateParams";
import type { DamageReason, ReasonType, UpdateDamageReasonRequest } from "../types";

export function ReasonsTab() {
  const { searchParams, updateParams } = useUpdateParams();
  const typeParam = searchParams.get("type");
  const type: ReasonType | undefined = typeParam === "DAMAGE" || typeParam === "LOSS" ? typeParam : undefined;
  const status = searchParams.get("status") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const query = useDamageReasons({
    type,
    isActive: status === "true" ? true : status === "false" ? false : undefined,
    page,
    limit: PAGE_SIZE,
  });
  const create = useCreateDamageReason();
  const update = useUpdateDamageReason();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<DamageReason | null>(null);

  const rows = query.data?.data ?? [];
  const totalPages = Math.max(1, query.data?.meta.totalPages ?? 1);
  const hasFilters = Boolean(type || status);

  const saveNew = async (v: ReasonFormValues, idempotencyKey: string) => {
    await create.mutateAsync({
      idempotencyKey,
      input: { code: v.code, name: v.name.trim(), type: v.type as ReasonType, isActive: v.isActive },
    });
  };

  const saveEdit = (reason: DamageReason) => async (v: ReasonFormValues) => {
    const input: UpdateDamageReasonRequest = {};
    if (v.name.trim() !== reason.name) input.name = v.name.trim();
    if (v.isActive !== reason.isActive) input.isActive = v.isActive;
    if (Object.keys(input).length) await update.mutateAsync({ id: reason.id, input });
  };

  const addButton = (
    <Button onClick={() => setCreating(true)}>
      <Plus />
      إضافة سبب
    </Button>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-[12rem_12rem]">
          <SelectField value={type ?? ""} onChange={(v) => updateParams({ type: v || null, page: null })}
            placeholder="كل الأنواع" aria-label="تصفية حسب النوع"
            options={Object.entries(REASON_TYPE_LABELS).map(([value, label]) => ({ value, label }))} />
          <SelectField value={status} onChange={(v) => updateParams({ status: v || null, page: null })}
            placeholder="كل الحالات" aria-label="تصفية حسب الحالة"
            options={[{ value: "true", label: "مفعّل" }, { value: "false", label: "معطّل" }]} />
        </div>
        {addButton}
      </div>

      {query.isLoading ? (
        <ListSkeleton />
      ) : query.isError ? (
        <ListError error={query.error} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <ListEmpty
          icon={TriangleAlert}
          text={hasFilters ? "لا توجد أسباب تطابق التصفية." : "لا توجد أسباب حتى الآن."}
          action={hasFilters ? (
            <Button variant="outline" onClick={() => updateParams({ type: null, status: null, page: null })}>مسح الفلاتر</Button>
          ) : addButton}
        />
      ) : (
        <section aria-label="جدول الأسباب" aria-busy={query.isPlaceholderData}
          className={`overflow-hidden rounded-xl border border-border/70 bg-card/75 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="min-w-48 text-right">السبب</TableHead>
                <TableHead className="min-w-40 text-right">الرمز</TableHead>
                <TableHead className="min-w-24 text-right">النوع</TableHead>
                <TableHead className="min-w-24 text-right">الحالة</TableHead>
                <TableHead className="w-52 text-center"><span className="sr-only">إجراءات</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((reason) => (
                <TableRow key={reason.id}>
                  <TableCell className="py-3 font-semibold">{reason.name}</TableCell>
                  <TableCell dir="ltr" className="text-end text-xs text-muted-foreground">{reason.code}</TableCell>
                  <TableCell><ReasonTypeBadge type={reason.type} /></TableCell>
                  <TableCell><ActiveBadge active={reason.isActive} /></TableCell>
                  <TableCell>
                    <div className="flex justify-center gap-2">
                      <Button variant="outline" size="sm" aria-label={`تعديل ${reason.name}`} onClick={() => setEditing(reason)}>
                        <Pencil />
                        تعديل
                      </Button>
                      <Button variant="ghost" size="sm" disabled={update.isPending}
                        aria-label={`${reason.isActive ? "تعطيل" : "تفعيل"} ${reason.name}`}
                        onClick={() => update.mutate({ id: reason.id, input: { isActive: !reason.isActive } })}>
                        {reason.isActive ? <PowerOff /> : <Power />}
                        {reason.isActive ? "تعطيل" : "تفعيل"}
                      </Button>
                    </div>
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

      {creating && <ReasonFormDialog onSubmit={saveNew} onClose={() => setCreating(false)} />}
      {editing && (
        <ReasonFormDialog key={editing.id} reason={editing} onSubmit={saveEdit(editing)} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
