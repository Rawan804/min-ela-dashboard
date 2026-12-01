import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useServices } from "../hooks/useServices";
import { useServiceMutations } from "../hooks/useServiceMutations";
import type { ServiceDto } from "../api/services.types";
import { ServiceFilters, type ServiceStatusFilter } from "../components/ServiceFilters";
import { SERVICES_TABLE_COLUMNS, ServicesTable } from "../components/ServicesTable";
import { ServiceForm } from "../components/ServiceForm";
import { ServiceComponentsPanel } from "../components/ServiceComponentsPanel";
import { PageHeader } from "@/shared/components/PageHeader";
import { Badge } from "@/shared/components/Badge";
import { Button } from "@/shared/components/Button";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { EmptyState, ErrorState, TableSkeleton } from "@/shared/components/ListStates";
import { toApiError } from "@/shared/api";
import { servicesDataSource } from "@/shared/config/servicesDataSource";

const parseStatus = (value: string | null): ServiceStatusFilter =>
  value === "active" || value === "inactive" ? value : "all";

export default function ServicesPage() {
  const [params, setParams] = useSearchParams();
  const status = parseStatus(params.get("status"));
  const [search, setSearch] = useState(params.get("search") ?? "");

  const query = useServices();
  const { update, setActive } = useServiceMutations();
  const [editing, setEditing] = useState<ServiceDto | null>(null);
  const [toDisable, setToDisable] = useState<ServiceDto | null>(null);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const items = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return (query.data?.data ?? [])
      .filter((s) => (status === "all" ? true : status === "active" ? s.isActive : !s.isActive))
      .filter((s) => !needle || s.nameAr.toLowerCase().includes(needle) || s.nameEn.toLowerCase().includes(needle))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [query.data, search, status]);

  const filtered = status !== "all" || search.trim() !== "";
  const toggle = (service: ServiceDto) => {
    if (service.isActive) setToDisable(service);
    else setActive.mutate({ id: service.id, isActive: true });
  };

  return (
    <>
      <div dir="rtl" className="flex min-w-0 flex-col gap-5 px-4 pb-6 sm:px-6 lg:gap-6 lg:px-8">
        <PageHeader
          flush
          title="إدارة الخدمات"
          description="الخدمات الأساسية في النظام. يمكن تعديل بياناتها وتفعيلها أو تعطيلها، وتحتها قاموس المكوّنات."
          actions={
            servicesDataSource === "mock" ? (
              <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-800">بيانات تجريبية</Badge>
            ) : undefined
          }
        />

        <>
            <ServiceFilters
              status={status}
              onStatusChange={(v) => setParam("status", v === "all" ? null : v)}
              search={search}
              onSearchChange={(v) => { setSearch(v); setParam("search", v.trim() || null); }}
            />

            <p className="sr-only" role="status" aria-live="polite">
              {query.isSuccess ? `${items.length} نتيجة` : ""}
            </p>

            {query.isLoading ? (
              <TableSkeleton columns={SERVICES_TABLE_COLUMNS} />
            ) : query.isError ? (
              <ErrorState message={toApiError(query.error).message} onRetry={() => void query.refetch()} />
            ) : items.length === 0 ? (
              <EmptyState
                title={filtered ? "لا توجد خدمات تطابق البحث" : "لا توجد خدمات"}
                hint={filtered ? "جرّب تغيير كلمة البحث أو التصفية." : "الخدمات تُهيّأ من الخادم ولا تُنشأ من هذه الواجهة."}
                action={filtered && <Button variant="outline" onClick={() => { setSearch(""); setParams(new URLSearchParams(), { replace: true }); }}>مسح التصفية</Button>}
              />
            ) : (
              <>
                <ServicesTable items={items} onEdit={setEditing} onToggle={toggle} busy={setActive.isPending} />
                <p className="text-sm text-muted-foreground tabular-nums">
                  {items.length.toLocaleString("ar-u-nu-latn")} من {(query.data?.total ?? items.length).toLocaleString("ar-u-nu-latn")} خدمة
                </p>
              </>
            )}
          </>

        <section aria-labelledby="components-title" className="flex flex-col gap-3 pt-2">
          <div>
            <h2 id="components-title" className="text-base font-semibold">مكوّنات الخدمات</h2>
            <p className="text-sm text-muted-foreground">
              قاموس المكوّنات التي يدعمها النظام (الرمز والسلوك ثابتان). الـ API لا يحدد أي مكوّنات تتبع لكل خدمة، لذلك تُعرض هنا كقائمة واحدة لكل الخدمات.
            </p>
          </div>
          <ServiceComponentsPanel />
        </section>
      </div>

      {editing && (
        <ServiceForm
          key={String(editing.id)}
          service={editing}
          onOpenChange={(open) => !open && setEditing(null)}
          onSubmit={(patch) => update.mutateAsync({ id: editing.id, patch })}
        />
      )}

      <ConfirmDialog
        open={toDisable !== null}
        onOpenChange={(open) => !open && setToDisable(null)}
        title="تعطيل الخدمة؟"
        description={`لن تظهر «${toDisable?.nameAr ?? ""}» للعملاء في الطلبات الجديدة إلى أن تُفعَّل مرة ثانية. الطلبات القائمة لا تتأثر.`}
        confirmLabel="تعطيل الخدمة"
        destructive
        pending={setActive.isPending}
        onConfirm={() => {
          if (!toDisable) return;
          setActive.mutate({ id: toDisable.id, isActive: false }, { onSettled: () => setToDisable(null) });
        }}
      />
    </>
  );
}
