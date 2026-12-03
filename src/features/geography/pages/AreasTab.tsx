import { useEffect, useMemo, useState } from "react";
import { Info, MapPin, Pencil, Plus, Search } from "lucide-react";
import {
  useAllGovernorates,
  useAllZones,
  useAreas,
  useCreateArea,
  useUpdateArea,
} from "../hooks/useGeography";
import { useUpdateParams } from "../hooks/useUpdateParams";
import { AreaFormDialog, type AreaFormValues } from "../components/AreaFormDialog";
import { GovernorateSelect } from "../components/GovernorateSelect";
import { ZoneSelect } from "../components/ZoneSelect";
import { CoveredBadge } from "../components/StateBadge";
import { Pager } from "../components/Pager";
import { COVERED_HELP, PAGE_SIZE, SEARCH_DEBOUNCE_MS, SEARCH_MAX_LENGTH } from "../constants";
import type { Area, UpdateAreaRequest } from "../types";
import { toApiError } from "@/shared/api";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { Skeleton } from "@/shared/components/Skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/Table";

export function AreasTab() {
  const { searchParams, updateParams } = useUpdateParams();

  // Filters and page live in the URL: ?governorate=&zone=&q=&page=
  const governorateParam = searchParams.get("governorate") ?? "";
  const zoneParam = searchParams.get("zone") ?? "";
  const qParam = searchParams.get("q") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  // Query names follow the API: governorateId, zoneId, search, page, limit.
  const areas = useAreas({
    page,
    limit: PAGE_SIZE,
    governorateId: governorateParam ? Number(governorateParam) : undefined,
    zoneId: zoneParam ? Number(zoneParam) : undefined,
    search: qParam || undefined,
  });
  const governorates = useAllGovernorates();
  const zones = useAllZones();

  // The Area response is flat (ids only), so names are looked up from the reference lists.
  const governorateNames = useMemo(
    () => new Map((governorates.data?.data ?? []).map((item) => [item.id, item.name])),
    [governorates.data],
  );
  const zoneNames = useMemo(
    () => new Map((zones.data?.data ?? []).map((item) => [item.id, item.name])),
    [zones.data],
  );
  const governorateNameOf = (area: Area) =>
    area.governorateName ?? governorateNames.get(area.governorateId) ?? "—";
  const zoneNameOf = (area: Area) =>
    area.deliveryZoneName ??
    (area.deliveryZoneId !== null ? zoneNames.get(area.deliveryZoneId) : undefined) ??
    "—";
  const create = useCreateArea();
  const update = useUpdateArea();

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Area | null>(null);
  const [search, setSearch] = useState(qParam);

  const { data, isLoading, isError, isPlaceholderData, refetch } = areas;
  const rows = data?.data ?? [];
  const totalPages = Math.max(1, data?.meta.totalPages ?? 1);
  const hasFilters = Boolean(governorateParam || zoneParam || qParam);

  // The search request is sent 300 ms after the last keystroke, trimmed, never empty.
  useEffect(() => {
    const next = search.trim();
    if (next === qParam) return;
    const timer = setTimeout(
      () => updateParams({ q: next || null, page: null }),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [search, qParam, updateParams]);

  const clearFilters = () => {
    setSearch("");
    updateParams({ governorate: null, zone: null, q: null, page: null });
  };

  const saveNew = async (values: AreaFormValues, idempotencyKey: string) => {
    await create.mutateAsync({
      idempotencyKey,
      input: {
        name: values.name,
        governorateId: Number(values.governorateId),
        ...(values.deliveryZoneId ? { deliveryZoneId: Number(values.deliveryZoneId) } : {}),
        ...(values.googlePlaceId ? { googlePlaceId: values.googlePlaceId } : {}),
      },
    });
  };

  const saveEdit = async (values: AreaFormValues) => {
    if (!editing) return;
    // Only the fields that changed are sent. An emptied zone / place id is sent as null.
    const input: UpdateAreaRequest = {};
    if (values.name !== editing.name) input.name = values.name;
    if (values.deliveryZoneId !== (editing.deliveryZoneId !== null ? String(editing.deliveryZoneId) : "")) {
      input.deliveryZoneId = values.deliveryZoneId ? Number(values.deliveryZoneId) : null;
    }
    if (values.googlePlaceId !== (editing.googlePlaceId ?? "")) {
      input.googlePlaceId = values.googlePlaceId || null;
    }
    if (Object.keys(input).length === 0) return;
    await update.mutateAsync({ id: editing.id, input });
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {COVERED_HELP}
        </p>
        <Button onClick={() => setCreating(true)}>
          <Plus />
          إضافة حي
        </Button>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={search}
            maxLength={SEARCH_MAX_LENGTH}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث باسم الحي"
            aria-label="بحث في الأحياء"
            className="ps-9"
            autoComplete="off"
          />
        </div>
        <GovernorateSelect
          value={governorateParam}
          onChange={(value) => updateParams({ governorate: value || null, page: null })}
          governorates={governorates.data?.data ?? []}
          loading={governorates.isLoading}
          placeholder="كل المحافظات"
          aria-label="تصفية حسب المحافظة"
        />
        <ZoneSelect
          value={zoneParam}
          onChange={(value) => updateParams({ zone: value || null, page: null })}
          zones={zones.data?.data ?? []}
          loading={zones.isLoading}
          placeholder="كل المناطق"
          aria-label="تصفية حسب منطقة التوصيل"
        />
      </section>

      {isLoading ? (
        <div className="space-y-3 rounded-xl border border-border/70 bg-card/70 p-5">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-14 w-full" />
          ))}
        </div>
      ) : isError ? (
        <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
          <p className="font-semibold text-destructive">{toApiError(areas.error).message}</p>
          <Button variant="outline" onClick={() => void refetch()}>إعادة المحاولة</Button>
        </div>
      ) : rows.length === 0 ? (
        <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
          <MapPin className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            {hasFilters ? "لا توجد أحياء تطابق البحث أو التصفية." : "لا توجد أحياء حتى الآن. أضف أول حي."}
          </p>
          {hasFilters ? (
            <Button variant="outline" onClick={clearFilters}>مسح الفلاتر</Button>
          ) : (
            <Button onClick={() => setCreating(true)}><Plus />إضافة حي</Button>
          )}
        </div>
      ) : (
        <section
          aria-label="جدول الأحياء"
          aria-busy={isPlaceholderData}
          className={`overflow-hidden rounded-xl border border-border/70 bg-card/75 transition-opacity ${
            isPlaceholderData ? "opacity-60" : ""
          }`}
        >
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="min-w-44 text-right">الحي</TableHead>
                <TableHead className="min-w-36 text-right">المحافظة</TableHead>
                <TableHead className="min-w-40 text-right">منطقة التوصيل</TableHead>
                <TableHead className="min-w-48 text-right">Google Place ID</TableHead>
                <TableHead className="min-w-28 text-right">التغطية</TableHead>
                <TableHead className="w-28 text-center">
                  <span className="sr-only">إجراءات</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((area, index) => (
                <TableRow
                  key={area.id}
                  className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:fill-mode-both"
                  style={{ animationDelay: `${index * 25}ms` }}
                >
                  <TableCell className="py-3 font-semibold">{area.name}</TableCell>
                  <TableCell className="text-sm">{governorateNameOf(area)}</TableCell>
                  <TableCell className="text-sm">{zoneNameOf(area)}</TableCell>
                  <TableCell
                    dir="ltr"
                    className="max-w-56 truncate text-end text-xs text-muted-foreground"
                  >
                    {area.googlePlaceId ?? "—"}
                  </TableCell>
                  <TableCell>
                    <CoveredBadge covered={area.isCovered} />
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label={`تعديل حي ${area.name}`}
                      onClick={() => setEditing(area)}
                    >
                      <Pencil />
                      تعديل
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Pager
            page={page}
            totalPages={totalPages}
            busy={isPlaceholderData}
            onPage={(next) => updateParams({ page: next > 1 ? String(next) : null })}
          />
        </section>
      )}

      {creating && (
        <AreaFormDialog
          key="area-new"
          governorates={governorates.data?.data ?? []}
          governoratesLoading={governorates.isLoading}
          zones={zones.data?.data ?? []}
          zonesLoading={zones.isLoading}
          onSubmit={saveNew}
          onClose={() => setCreating(false)}
        />
      )}
      {editing && (
        <AreaFormDialog
          key={`area-${editing.id}`}
          area={editing}
          governorateName={governorateNameOf(editing)}
          governorates={governorates.data?.data ?? []}
          governoratesLoading={governorates.isLoading}
          zones={zones.data?.data ?? []}
          zonesLoading={zones.isLoading}
          onSubmit={saveEdit}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
