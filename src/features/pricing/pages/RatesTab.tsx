import { useState } from "react";
import { ChevronLeft, Info, Plus, Tags } from "lucide-react";
import { Button } from "@/shared/components/Button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/Table";
import { Amount } from "../components/Amount";
import { CurrentBadge } from "../components/CurrentBadge";
import { describeScope } from "../components/describeScope";
import { ListEmpty, ListError, ListSkeleton } from "../components/ListStates";
import { Pager } from "../components/Pager";
import { RateDetailsDialog } from "../components/RateDetailsDialog";
import { RateFormDialog } from "../components/RateFormDialog";
import { RetireRateDialog } from "../components/RetireRateDialog";
import { SelectField } from "../components/SelectField";
import { CURRENCIES, PAGE_SIZE, RATE_TYPES } from "../constants";
import { formatDate, isCurrent } from "../format";
import { useCreateRate, usePricingRefs, useRates, useReplaceRate, useRetireRate } from "../hooks/usePricing";
import { useUpdateParams } from "../hooks/useUpdateParams";
import type { Rate } from "../types";

type Active = { mode: "create" } | { mode: "details" | "replace" | "retire"; rate: Rate } | null;

const FILTERS = ["type", "service", "package", "zone", "currency"] as const;

export function RatesTab() {
  const { searchParams, updateParams } = useUpdateParams();
  const [type, service, pack, zone, currency] = FILTERS.map((key) => searchParams.get(key) ?? "");
  const history = searchParams.get("view") === "all";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const query = useRates({
    rateType: type || undefined,
    serviceId: service ? Number(service) : undefined,
    packageId: pack ? Number(pack) : undefined,
    zoneId: zone ? Number(zone) : undefined,
    currencyCode: currency || undefined,
    currentOnly: !history,
    page,
    limit: PAGE_SIZE,
  });
  const refs = usePricingRefs().data;
  const create = useCreateRate();
  const replace = useReplaceRate();
  const retire = useRetireRate();
  const [active, setActive] = useState<Active>(null);
  const close = () => setActive(null);

  const rows = query.data?.data ?? [];
  const totalPages = Math.max(1, query.data?.meta.totalPages ?? 1);
  const hasFilters = Boolean(type || service || pack || zone || currency);

  // serviceId and packageId never go together.
  const setFilter = (patch: Record<string, string | null>) => updateParams({ ...patch, page: null });
  const refOptions = (list: { id: number; name: string }[] = []) =>
    list.map((row) => ({ value: String(row.id), label: row.name }));
  const mapOptions = (map: Record<string, string>) =>
    Object.entries(map).map(([value, label]) => ({ value, label }));

  const addButton = (
    <Button onClick={() => setActive({ mode: "create" })}>
      <Plus />
      إضافة تعرفة
    </Button>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          الأخصّ يغلب الأعم: باقة ثم خدمة ثم عام، ومع المنطقة قبل «كل المناطق».
        </p>
        {addButton}
      </div>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <SelectField value={type} onChange={(v) => setFilter({ type: v })} options={mapOptions(RATE_TYPES)}
          placeholder="كل الأنواع" aria-label="تصفية حسب النوع" />
        <SelectField value={service} onChange={(v) => setFilter({ service: v, package: null })}
          options={refOptions(refs?.services)} placeholder="كل الخدمات" aria-label="تصفية حسب الخدمة" />
        <SelectField value={pack} onChange={(v) => setFilter({ package: v, service: null })}
          options={refOptions(refs?.packages)} placeholder="كل الباقات" aria-label="تصفية حسب الباقة" />
        <SelectField value={zone} onChange={(v) => setFilter({ zone: v })} options={refOptions(refs?.zones)}
          placeholder="كل المناطق" aria-label="تصفية حسب المنطقة" />
        <SelectField value={currency} onChange={(v) => setFilter({ currency: v })} options={mapOptions(CURRENCIES)}
          placeholder="كل العملات" aria-label="تصفية حسب العملة" />
        <SelectField value={history ? "all" : ""} onChange={(v) => setFilter({ view: v })}
          options={[{ value: "all", label: "مع السجل" }]} placeholder="السارية فقط" aria-label="السجل" />
      </div>

      {query.isLoading ? (
        <ListSkeleton />
      ) : query.isError ? (
        <ListError error={query.error} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <ListEmpty
          icon={Tags}
          text={hasFilters ? "لا توجد تعرفات تطابق التصفية." : "لا توجد تعرفات حتى الآن."}
          action={hasFilters ? (
            <Button variant="outline"
              onClick={() => setFilter({ type: null, service: null, package: null, zone: null, currency: null })}>
              مسح الفلاتر
            </Button>
          ) : addButton}
        />
      ) : (
        <section aria-label="جدول التعرفات" aria-busy={query.isPlaceholderData}
          className={`overflow-hidden rounded-xl border border-border/70 bg-card/75 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="min-w-44 text-right">النوع</TableHead>
                <TableHead className="min-w-44 text-right">النطاق</TableHead>
                <TableHead className="min-w-48 text-right">السعر</TableHead>
                <TableHead className="min-w-28 text-right">سارية من</TableHead>
                <TableHead className="min-w-24 text-right">الحالة</TableHead>
                <TableHead className="w-10"><span className="sr-only">التفاصيل</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((rate) => {
                const scope = describeScope(rate, refs);
                return (
                  <TableRow key={rate.id} className={`group cursor-pointer ${isCurrent(rate) ? "" : "opacity-60"}`}
                    onClick={() => setActive({ mode: "details", rate })}>
                    <TableCell className="py-3">
                      <button type="button" className="text-right font-semibold outline-none focus-visible:underline">
                        {RATE_TYPES[rate.rateType] ?? rate.rateType}
                      </button>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{scope.target}</p>
                      <p className="text-xs text-muted-foreground">
                        {[scope.zone, scope.component].filter(Boolean).join(" · ")}
                      </p>
                    </TableCell>
                    <TableCell><Amount rate={rate} /></TableCell>
                    <TableCell className="text-sm">{formatDate(rate.effectiveFrom)}</TableCell>
                    <TableCell><CurrentBadge current={isCurrent(rate)} /></TableCell>
                    <TableCell>
                      <ChevronLeft aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-hover:-translate-x-1" />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {totalPages > 1 && (
            <Pager page={page} totalPages={totalPages} busy={query.isPlaceholderData}
              onPage={(next) => updateParams({ page: next > 1 ? String(next) : null })} />
          )}
        </section>
      )}

      {active?.mode === "create" && (
        <RateFormDialog refs={refs} onClose={close}
          onSubmit={async (input, key) => { await create.mutateAsync({ input, key }); }} />
      )}
      {active?.mode === "details" && (
        <RateDetailsDialog rate={active.rate} refs={refs} onClose={close}
          onReplace={() => setActive({ mode: "replace", rate: active.rate })}
          onRetire={() => setActive({ mode: "retire", rate: active.rate })} />
      )}
      {active?.mode === "replace" && (
        <RateFormDialog replacing={active.rate} refs={refs} onClose={close}
          onSubmit={async (input, key) => { await replace.mutateAsync({ id: active.rate.id, input, key }); }} />
      )}
      {active?.mode === "retire" && (
        <RetireRateDialog onClose={close}
          onConfirm={async (reason, key) => { await retire.mutateAsync({ id: active.rate.id, reason, key }); }} />
      )}
    </>
  );
}
