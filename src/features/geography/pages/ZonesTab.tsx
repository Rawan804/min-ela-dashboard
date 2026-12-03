import { useState } from "react";
import { MapPinned, Pencil, Plus } from "lucide-react";
import { useCreateZone, useUpdateZone, useZones } from "../hooks/useGeography";
import { useUpdateParams } from "../hooks/useUpdateParams";
import { ZoneFormDialog, type ZoneFormValues } from "../components/ZoneFormDialog";
import { BooleanFilterSelect } from "../components/BooleanFilterSelect";
import { Pager } from "../components/Pager";
import { ServiceableBadge } from "../components/StateBadge";
import { PAGE_SIZE } from "../constants";
import type { DeliveryZone } from "../types";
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

export function ZonesTab() {
  const { searchParams, updateParams } = useUpdateParams();
  const serviceableParam = searchParams.get("serviceable") ?? "";
  const isServiceable =
    serviceableParam === "true" ? true : serviceableParam === "false" ? false : undefined;
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const query = useZones({ isServiceable, page, limit: PAGE_SIZE });
  const create = useCreateZone();
  const update = useUpdateZone();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<DeliveryZone | null>(null);

  const rows = query.data?.data ?? [];
  const totalPages = Math.max(1, query.data?.meta.totalPages ?? 1);

  const saveNew = async (values: ZoneFormValues, idempotencyKey: string) => {
    await create.mutateAsync({ input: values, idempotencyKey });
  };

  const saveEdit = async (values: ZoneFormValues) => {
    if (!editing) return;
    // Only the fields that changed are sent.
    const input = {
      ...(values.name !== editing.name ? { name: values.name } : {}),
      ...(values.isServiceable !== editing.isServiceable
        ? { isServiceable: values.isServiceable }
        : {}),
    };
    if (Object.keys(input).length === 0) return;
    await update.mutateAsync({ id: editing.id, input });
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-full sm:max-w-48">
          <BooleanFilterSelect
            value={serviceableParam}
            onChange={(value) => updateParams({ serviceable: value || null, page: null })}
            placeholder="كل المناطق"
            trueLabel="قابلة للخدمة"
            falseLabel="غير مخدومة"
            aria-label="تصفية حسب الخدمة"
          />
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus />
          إنشاء منطقة توصيل
        </Button>
      </div>

      {query.isLoading ? (
        <div className="space-y-3 rounded-xl border border-border/70 bg-card/70 p-5">
          {[0, 1, 2].map((row) => (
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
          <MapPinned className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            {serviceableParam ? "لا توجد مناطق بهذا الفلتر." : "لا توجد مناطق توصيل حتى الآن."}
          </p>
          {serviceableParam ? (
            <Button variant="outline" onClick={() => updateParams({ serviceable: null, page: null })}>
              مسح الفلتر
            </Button>
          ) : (
            <Button onClick={() => setCreating(true)}><Plus />إنشاء منطقة توصيل</Button>
          )}
        </div>
      ) : (
        <section
          aria-label="جدول مناطق التوصيل"
          aria-busy={query.isPlaceholderData}
          className={`overflow-hidden rounded-xl border border-border/70 bg-card/75 transition-opacity ${
            query.isPlaceholderData ? "opacity-60" : ""
          }`}
        >
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="min-w-48 text-right">المنطقة</TableHead>
                <TableHead className="min-w-36 text-right">الخدمة</TableHead>
                <TableHead className="w-28 text-center">
                  <span className="sr-only">إجراءات</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((zone, index) => (
                <TableRow
                  key={zone.id}
                  className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:fill-mode-both"
                  style={{ animationDelay: `${index * 25}ms` }}
                >
                  <TableCell className="py-3 font-semibold">{zone.name}</TableCell>
                  <TableCell>
                    <ServiceableBadge serviceable={zone.isServiceable} />
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label={`تعديل منطقة ${zone.name}`}
                      onClick={() => setEditing(zone)}
                    >
                      <Pencil />
                      تعديل
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {totalPages > 1 && (
            <Pager
              page={page}
              totalPages={totalPages}
              busy={query.isPlaceholderData}
              onPage={(next) => updateParams({ page: next > 1 ? String(next) : null })}
            />
          )}
        </section>
      )}

      {creating && (
        <ZoneFormDialog key="zone-new" onSubmit={saveNew} onClose={() => setCreating(false)} />
      )}
      {editing && (
        <ZoneFormDialog
          key={`zone-${editing.id}`}
          zone={editing}
          onSubmit={saveEdit}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
