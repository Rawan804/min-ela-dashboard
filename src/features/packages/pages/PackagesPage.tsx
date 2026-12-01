import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { usePackages, type ScopedPackageParams } from "../hooks/usePackages";
import { usePackageMutations } from "../hooks/usePackageMutations";
import type { PackageDto } from "../api/packages.types";
import { PackageFilters, type PackageStatusFilter } from "../components/PackageFilters";
import { PACKAGES_TABLE_COLUMNS, PackagesTable } from "../components/PackagesTable";
import { PackageForm } from "../components/PackageForm";
import { PackageStatusDialog } from "../components/PackageStatusDialog";
import { FULL_MOVING_SERVICE_ID } from "@/shared/config/fullMovingService";
import { PageHeader } from "@/shared/components/PageHeader";
import { Badge } from "@/shared/components/Badge";
import { Button } from "@/shared/components/Button";
import { EmptyState, ErrorState, TableSkeleton } from "@/shared/components/ListStates";
import { toApiError } from "@/shared/api";
import { packagesDataSource } from "@/shared/config/packagesDataSource";

const parseStatus = (value: string | null): PackageStatusFilter =>
  value === "active" || value === "inactive" ? value : "all";

export default function PackagesPage() {
  const [params, setParams] = useSearchParams();
  const status = parseStatus(params.get("status"));
  const [search, setSearch] = useState(params.get("search") ?? "");

  // `isActive` is a documented server-side filter (ADM-023); the Full Moving scope is applied inside usePackages.
  const queryParams = useMemo<ScopedPackageParams>(() => (status === "all" ? {} : { isActive: status === "active" }), [status]);
  const query = usePackages(queryParams);
  const { update } = usePackageMutations();
  const [editing, setEditing] = useState<PackageDto | null>(null);
  const [toggling, setToggling] = useState<PackageDto | null>(null);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const items = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return (query.data?.data ?? [])
      .filter((p) => !needle || [p.nameAr, p.nameEn, p.code].some((v) => v.toLowerCase().includes(needle)))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [query.data, search]);

  const filtered = status !== "all" || search.trim() !== "";

  return (
    <>
      <div dir="rtl" className="flex min-w-0 flex-col gap-5 px-4 pb-6 sm:px-6 lg:gap-6 lg:px-8">
        <PageHeader
          flush
          title="إدارة الباقات"
          description="باقات خدمة النقل الكامل فقط: بيانات العرض وأهلية العقار والمكوّنات المشمولة وترتيب الظهور."
          actions={
            packagesDataSource === "mock" ? (
              <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-800">بيانات تجريبية</Badge>
            ) : undefined
          }
        />

        <PackageFilters
          status={status}
          onStatusChange={(v) => setParam("status", v === "all" ? null : v)}
          search={search}
          onSearchChange={(v) => { setSearch(v); setParam("search", v.trim() || null); }}
        />

        <p className="sr-only" role="status" aria-live="polite">{query.isSuccess ? `${items.length} نتيجة` : ""}</p>

        {!FULL_MOVING_SERVICE_ID ? (
          <ErrorState message="لم يُضبط معرّف خدمة النقل الكامل (VITE_FULL_MOVING_SERVICE_ID)، لذلك لا يمكن تحميل الباقات." />
        ) : query.isLoading ? (
          <TableSkeleton columns={PACKAGES_TABLE_COLUMNS} />
        ) : query.isError ? (
          <ErrorState message={toApiError(query.error).message} onRetry={() => void query.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState
            title={filtered ? "لا توجد باقات تطابق البحث" : "لا توجد باقات"}
            hint={filtered ? "جرّب تغيير كلمة البحث أو التصفية." : "الباقات تُهيّأ من الخادم ولا تُنشأ من هذه الواجهة."}
            action={filtered && <Button variant="outline" onClick={() => { setSearch(""); setParams(new URLSearchParams(), { replace: true }); }}>مسح التصفية</Button>}
          />
        ) : (
          <>
            <PackagesTable items={items} onEdit={setEditing} onToggle={setToggling} />
            <p className="text-sm text-muted-foreground tabular-nums">{items.length.toLocaleString("ar-u-nu-latn")} باقة</p>
          </>
        )}
      </div>

      {editing && (
        <PackageForm
          key={String(editing.id)}
          item={editing}
          onClose={() => setEditing(null)}
          onSubmit={(request) => update.mutateAsync({ id: editing.id, request })}
        />
      )}

      {toggling && (
        <PackageStatusDialog
          packageName={toggling.nameAr}
          nextActive={!toggling.isActive}
          onClose={() => setToggling(null)}
          onSubmit={(reason) => update.mutateAsync({ id: toggling.id, request: { isActive: !toggling.isActive, reason } })}
        />
      )}
    </>
  );
}
