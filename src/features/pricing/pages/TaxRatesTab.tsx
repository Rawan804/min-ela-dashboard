import { useState } from "react";
import { Percent, Plus, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/shared/components/Button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/Table";
import { CurrentBadge } from "../components/CurrentBadge";
import { ListEmpty, ListError, ListSkeleton } from "../components/ListStates";
import { Pager } from "../components/Pager";
import { SelectField } from "../components/SelectField";
import { TaxFormDialog } from "../components/TaxFormDialog";
import { PAGE_SIZE } from "../constants";
import { formatDate, formatDecimal, isCurrent } from "../format";
import { useCreateTaxRate, useReplaceTaxRate, useTaxRates } from "../hooks/usePricing";
import { useUpdateParams } from "../hooks/useUpdateParams";
import type { TaxRate } from "../types";

export function TaxRatesTab() {
  const { searchParams, updateParams } = useUpdateParams();
  const history = searchParams.get("view") === "all";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const query = useTaxRates({ currentOnly: !history, page, limit: PAGE_SIZE });
  const create = useCreateTaxRate();
  const replace = useReplaceTaxRate();
  const [creating, setCreating] = useState(false);
  const [replacing, setReplacing] = useState<TaxRate | null>(null);

  const rows = query.data?.data ?? [];
  const totalPages = Math.max(1, query.data?.meta.totalPages ?? 1);
  const addButton = (
    <Button onClick={() => setCreating(true)}>
      <Plus />
      إضافة ضريبة
    </Button>
  );

  return (
    <>
      <p className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400">
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        السياسة الضريبية لم تُعتمد بعد. تأكد من اعتمادها قبل إضافة أو تغيير أي معدل.
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-full sm:max-w-48">
          <SelectField value={history ? "all" : ""} onChange={(v) => updateParams({ view: v || null, page: null })}
            options={[{ value: "all", label: "مع السجل" }]} placeholder="السارية فقط" aria-label="السجل" />
        </div>
        {addButton}
      </div>

      {query.isLoading ? (
        <ListSkeleton />
      ) : query.isError ? (
        <ListError error={query.error} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <ListEmpty icon={Percent} text="لا توجد معدلات ضريبية." action={addButton} />
      ) : (
        <section aria-label="جدول الضرائب" aria-busy={query.isPlaceholderData}
          className={`overflow-hidden rounded-xl border border-border/70 bg-card/75 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="min-w-48 text-right">الضريبة</TableHead>
                <TableHead className="min-w-24 text-right">النسبة</TableHead>
                <TableHead className="min-w-28 text-right">سارية من</TableHead>
                <TableHead className="min-w-28 text-right">انتهت في</TableHead>
                <TableHead className="min-w-24 text-right">الحالة</TableHead>
                <TableHead className="w-32 text-center"><span className="sr-only">إجراءات</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((tax) => (
                <TableRow key={tax.id} className={isCurrent(tax) ? "" : "opacity-60"}>
                  <TableCell className="py-3">
                    <p className="font-semibold">{tax.name}</p>
                    <p className="text-xs text-muted-foreground">{tax.code}</p>
                  </TableCell>
                  <TableCell className="font-bold tabular-nums">{formatDecimal(tax.ratePercent)}%</TableCell>
                  <TableCell className="text-sm">{formatDate(tax.effectiveFrom)}</TableCell>
                  <TableCell className="text-sm">{formatDate(tax.effectiveTo)}</TableCell>
                  <TableCell><CurrentBadge current={isCurrent(tax)} /></TableCell>
                  <TableCell className="text-center">
                    {isCurrent(tax) && (
                      <Button variant="outline" size="sm" aria-label={`استبدال معدل ${tax.name}`} onClick={() => setReplacing(tax)}>
                        <RefreshCw />
                        استبدال
                      </Button>
                    )}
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

      {creating && (
        <TaxFormDialog onClose={() => setCreating(false)}
          onSubmit={async (input, key) => { await create.mutateAsync({ input, key }); }} />
      )}
      {replacing && (
        <TaxFormDialog replacing={replacing} onClose={() => setReplacing(null)}
          onSubmit={async ({ ratePercent, reason }, key) => {
            await replace.mutateAsync({ id: replacing.id, input: { ratePercent, reason }, key });
          }} />
      )}
    </>
  );
}
