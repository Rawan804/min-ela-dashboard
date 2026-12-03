
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpDown,
  CalendarDays,
  FileText,
  Hash,
  Pencil,
  Power,
  PowerOff,
  Sparkles,
} from "lucide-react";
import { useService } from "../hooks/useServices";
import { useServiceMutations } from "../hooks/useServiceMutations";
import { ServiceForm } from "../components/ServiceForm";
import { CatalogImage } from "@/features/files/components/CatalogImage";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { Skeleton } from "@/shared/components/Skeleton";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { Card, CardContent } from "@/shared/components/Card";
import { EmptyState, ErrorState } from "@/shared/components/ListStates";
import { toApiError } from "@/shared/api";
import { servicesDataSource } from "@/shared/config/servicesDataSource";

const BackLink = () => (
  <Button variant="ghost" className="w-fit px-2 text-muted-foreground hover:text-foreground" asChild>
    <Link to="/services">
      <ArrowRight className="size-4" />
      العودة إلى الخدمات
    </Link>
  </Button>
);

export default function ServiceDetailsPage() {
  const { serviceId = "" } = useParams();
  const query = useService(serviceId);
  const { update, setActive } = useServiceMutations();

  const [editing, setEditing] = useState(false);
  const [confirmDisable, setConfirmDisable] = useState(false);
  const service = query.data;

  return (
    <div
      dir="rtl"
      className="feature-page"
    >
      {query.isLoading ? (
        <>
          <Skeleton className="h-9 w-36" />
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </>
      ) : query.isError ? (
        <>
          <BackLink />
          <ErrorState
            message={toApiError(query.error).message}
            onRetry={() => void query.refetch()}
          />
        </>
      ) : !service ? (
        <>
          <BackLink />
          <EmptyState title="لم يتم العثور على الخدمة" hint="قد يكون الرابط غير صحيح." />
        </>
      ) : (
        <>
          <BackLink />

          <PageHeader
            flush
            title={service.nameAr}
            description="تفاصيل الخدمة وبياناتها الأساسية."
            actions={
              <div className="flex flex-wrap items-center gap-2">
                {servicesDataSource === "mock" && (
                  <Badge
                    variant="outline"
                    className="border-amber-500/30 bg-amber-500/10 text-amber-800"
                  >
                    بيانات تجريبية
                  </Badge>
                )}
                <StatusBadge
                  label={service.isActive ? "نشطة" : "غير نشطة"}
                  tone={service.isActive ? "success" : "muted"}
                />
                <Button
                  variant="outline"
                  disabled={setActive.isPending}
                  onClick={() =>
                    service.isActive
                      ? setConfirmDisable(true)
                      : setActive.mutate({ id: service.id, isActive: true })
                  }
                >
                  {service.isActive ? <PowerOff /> : <Power />}
                  {service.isActive ? "تعطيل الخدمة" : "تفعيل الخدمة"}
                </Button>
                <Button onClick={() => setEditing(true)}>
                  <Pencil />
                  تعديل البيانات
                </Button>
              </div>
            }
          />

          <Card className="overflow-hidden rounded-2xl border-border/70 shadow-none">
            <CardContent className="p-0">
              <div className="grid min-w-0 lg:grid-cols-[minmax(260px,0.8fr)_1.4fr]">
                <div className="relative min-h-56 overflow-hidden bg-muted sm:min-h-64 lg:min-h-full">
                  <CatalogImage
                    fileId={service.imageFileId}
                    alt={service.nameAr}
                    className="absolute inset-0 size-full rounded-none object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                  <div className="absolute bottom-4 right-4">
                    <span className="rounded-full border border-white/30 bg-black/25 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                      صورة الخدمة
                    </span>
                  </div>
                </div>

                <div className="flex min-w-0 flex-col justify-center gap-6 p-5 sm:p-7 lg:p-8">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Sparkles className="size-4 text-primary" />
                      نظرة عامة
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                      {service.nameAr}
                    </h2>
                    <p className="text-sm text-muted-foreground" dir="ltr" lang="en">
                      {service.nameEn}
                    </p>
                    <p className="max-w-2xl whitespace-pre-line text-sm leading-7 text-muted-foreground">
                      {service.description || "لا يوجد وصف مضاف لهذه الخدمة حتى الآن."}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <InfoTile
                      icon={Hash}
                      label="المعرّف النصي"
                      value={
                        service.slug ? (
                          <span dir="ltr" className="font-mono text-sm">{service.slug}</span>
                        ) : "—"
                      }
                    />
                    <InfoTile
                      icon={ArrowUpDown}
                      label="ترتيب العرض"
                      value={service.displayOrder.toLocaleString("ar-u-nu-latn")}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FileText className="size-[18px]" />
              </div>
              <div>
                <h2 className="font-bold">معلومات الخدمة</h2>
                <p className="text-xs text-muted-foreground">البيانات المعتمدة لهذه الخدمة في النظام</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <InfoTile icon={FileText} label="الاسم بالعربية" value={service.nameAr} />
              <InfoTile
                icon={FileText}
                label="الاسم بالإنكليزية"
                value={<span dir="ltr" lang="en">{service.nameEn}</span>}
              />
              <InfoTile
                icon={Hash}
                label="المعرّف النصي (Slug)"
                value={
                  service.slug ? (
                    <span dir="ltr" className="font-mono text-sm">{service.slug}</span>
                  ) : "—"
                }
              />
              <InfoTile
                icon={ArrowUpDown}
                label="ترتيب العرض"
                value={service.displayOrder.toLocaleString("ar-u-nu-latn")}
              />
              <InfoTile
                icon={CalendarDays}
                label="حالة الخدمة"
                value={
                  <StatusBadge
                    label={service.isActive ? "نشطة" : "غير نشطة"}
                    tone={service.isActive ? "success" : "muted"}
                  />
                }
              />
            </div>
          </section>

          {editing && (
            <ServiceForm
              service={service}
              onOpenChange={(open) => !open && setEditing(false)}
              onSubmit={(patch) => update.mutateAsync({ id: service.id, patch })}
            />
          )}

          <ConfirmDialog
            open={confirmDisable}
            onOpenChange={setConfirmDisable}
            title="تعطيل الخدمة؟"
            description={`لن تظهر «${service.nameAr}» للعملاء في الطلبات الجديدة إلى أن تُفعَّل مرة ثانية. الطلبات القائمة لا تتأثر.`}
            confirmLabel="تعطيل الخدمة"
            destructive
            pending={setActive.isPending}
            onConfirm={() =>
              setActive.mutate(
                { id: service.id, isActive: false },
                { onSettled: () => setConfirmDisable(false) },
              )
            }
          />
        </>
      )}
    </div>
  );
}

function InfoTile({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-border/70 bg-card p-4">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 space-y-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="break-words text-sm font-semibold">{value}</div>
      </div>
    </div>
  );
}
