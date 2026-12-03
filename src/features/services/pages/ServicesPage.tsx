
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Layers3, Search, ShieldCheck, ShieldX, Wrench } from "lucide-react";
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

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "default",
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ElementType;
  tone?: "default" | "success" | "muted";
}) {
  const tones = {
    default: "bg-primary/10 text-primary",
    success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    muted: "bg-muted text-muted-foreground",
  };

  return (
    <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
      <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon className="size-5" />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-1 text-2xl font-bold tabular-nums">
          {value.toLocaleString("ar-u-nu-latn")}
        </p>
        <p className="mt-1 truncate text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

export default function ServicesPage() {
  const [params, setParams] = useSearchParams();
  const status = parseStatus(params.get("status"));
  const [search, setSearch] = useState(params.get("search") ?? "");

  const query = useServices();
  const { update, setActive } = useServiceMutations();
  const [editing, setEditing] = useState<ServiceDto | null>(null);
  const [toDisable, setToDisable] = useState<ServiceDto | null>(null);

  const allItems = query.data?.data ?? [];

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const items = useMemo(() => {
    const needle = search.trim().toLowerCase();

    return allItems
      .filter((service) =>
        status === "all"
          ? true
          : status === "active"
            ? service.isActive
            : !service.isActive,
      )
      .filter(
        (service) =>
          !needle ||
          service.nameAr.toLowerCase().includes(needle) ||
          service.nameEn.toLowerCase().includes(needle),
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [allItems, search, status]);

  const activeCount = allItems.filter((service) => service.isActive).length;
  const inactiveCount = allItems.length - activeCount;
  const filtered = status !== "all" || search.trim() !== "";

  const toggle = (service: ServiceDto) => {
    if (service.isActive) setToDisable(service);
    else setActive.mutate({ id: service.id, isActive: true });
  };

  return (
    <>
      <div
        dir="rtl"
        className="mx-auto flex min-w-0 w-full max-w-[1600px] flex-col gap-7 px-4 pb-8 sm:px-6 lg:gap-8 lg:px-8"
      >
        <PageHeader
          flush
          title="إدارة الخدمات"
          description="إدارة الخدمات المتاحة للعملاء، وتنظيم بياناتها ومكوّناتها من مكان واحد."
          actions={
            servicesDataSource === "mock" ? (
              <Badge
                variant="outline"
                className="border-amber-500/30 bg-amber-500/10 text-amber-800"
              >
                بيانات تجريبية
              </Badge>
            ) : undefined
          }
        />

        {query.isSuccess && (
          <section aria-label="ملخص الخدمات" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="إجمالي الخدمات"
              value={allItems.length}
              description="عدد الخدمات المسجلة في النظام"
              icon={Layers3}
            />
            <StatCard
              title="الخدمات النشطة"
              value={activeCount}
              description="متاحة للعملاء في الطلبات الجديدة"
              icon={ShieldCheck}
              tone="success"
            />
            <StatCard
              title="الخدمات غير النشطة"
              value={inactiveCount}
              description="غير متاحة للطلبات الجديدة حالياً"
              icon={ShieldX}
              tone="muted"
            />
          </section>
        )}

        <section className="min-w-0 space-y-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Wrench className="size-[18px]" />
              </div>
              <h2 className="text-lg font-bold">الخدمات المسجلة</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              ابحث عن خدمة أو صفّها حسب حالتها، ويمكنك تعديل بياناتها أو تغيير حالة تفعيلها.
            </p>
          </div>

          <ServiceFilters
            status={status}
            onStatusChange={(value) => setParam("status", value === "all" ? null : value)}
            search={search}
            onSearchChange={(value) => {
              setSearch(value);
              setParam("search", value.trim() || null);
            }}
          />

          <p className="sr-only" role="status" aria-live="polite">
            {query.isSuccess ? `${items.length} نتيجة` : ""}
          </p>

          {query.isLoading ? (
            <TableSkeleton columns={SERVICES_TABLE_COLUMNS} />
          ) : query.isError ? (
            <ErrorState
              message={toApiError(query.error).message}
              onRetry={() => void query.refetch()}
            />
          ) : items.length === 0 ? (
            <EmptyState
              title={filtered ? "لا توجد خدمات تطابق البحث" : "لا توجد خدمات"}
              hint={
                filtered
                  ? "جرّب تغيير كلمة البحث أو التصفية."
                  : "الخدمات تُهيّأ من الخادم ولا تُنشأ من هذه الواجهة."
              }
              action={
                filtered && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch("");
                      setParams(new URLSearchParams(), { replace: true });
                    }}
                  >
                    مسح التصفية
                  </Button>
                )
              }
            />
          ) : (
            <>
              <ServicesTable
                items={items}
                onEdit={setEditing}
                onToggle={toggle}
                busy={setActive.isPending}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
                <span>
                  عرض {items.length.toLocaleString("ar-u-nu-latn")} من{" "}
                  {(query.data?.total ?? items.length).toLocaleString("ar-u-nu-latn")} خدمة
                </span>
                {filtered && (
                  <span className="rounded-full bg-muted px-3 py-1">
                    نتائج مفلترة
                  </span>
                )}
              </div>
            </>
          )}
        </section>

        <section
          aria-labelledby="components-title"
          className="min-w-0 space-y-4 border-t border-border/70 pt-7"
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Layers3 className="size-[18px]" />
              </div>
              <h2 id="components-title" className="text-lg font-bold">
                قاموس مكوّنات الخدمات
              </h2>
            </div>
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
              المكوّنات التي يدعمها النظام وتُستخدم ضمن إعدادات الخدمات والباقات.
              يمكنك تعديل أسماء المكوّنات وأوصافها، بينما يبقى الرمز وسلوك المكوّن ثابتين.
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
          setActive.mutate(
            { id: toDisable.id, isActive: false },
            { onSettled: () => setToDisable(null) },
          );
        }}
      />
    </>
  );
}
