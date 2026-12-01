import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Pencil, Power, PowerOff } from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/Card";
import { EmptyState, ErrorState } from "@/shared/components/ListStates";
import { toApiError } from "@/shared/api";
import { servicesDataSource } from "@/shared/config/servicesDataSource";

const BackLink = () => (
  <Button variant="outline" className="w-fit" asChild>
    <Link to="/services"><ArrowRight />كل الخدمات</Link>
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
    <div dir="rtl" className="flex min-w-0 flex-col gap-5 px-4 pb-6 sm:px-6 lg:gap-6 lg:px-8">
      {query.isLoading ? (
        <>
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-10 w-72" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </>
      ) : query.isError ? (
        <>
          <BackLink />
          <ErrorState message={toApiError(query.error).message} onRetry={() => void query.refetch()} />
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
            description={service.nameEn}
            actions={
              <>
                {servicesDataSource === "mock" && (
                  <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-800">بيانات تجريبية</Badge>
                )}
                <StatusBadge active={service.isActive} />
                <Button
                  variant="outline"
                  disabled={setActive.isPending}
                  onClick={() => (service.isActive ? setConfirmDisable(true) : setActive.mutate({ id: service.id, isActive: true }))}
                >
                  {service.isActive ? <PowerOff /> : <Power />}
                  {service.isActive ? "تعطيل" : "تفعيل"}
                </Button>
                <Button onClick={() => setEditing(true)}><Pencil />تعديل</Button>
              </>
            }
          />

          <Card>
            <CardHeader><CardTitle className="text-base">بيانات الخدمة</CardTitle></CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-[16rem_minmax(0,1fr)]">
              <CatalogImage fileId={service.imageFileId} alt={service.nameAr} className="aspect-[16/10] w-full rounded-xl" />
              <dl className="grid content-start gap-x-8 gap-y-5 sm:grid-cols-2">
                <Field label="الاسم بالعربية">{service.nameAr}</Field>
                <Field label="الاسم بالإنكليزية"><span dir="ltr" lang="en">{service.nameEn}</span></Field>
                <Field label="المعرّف النصي (slug)">
                  {service.slug ? <span dir="ltr" className="font-mono text-sm">{service.slug}</span> : "—"}
                </Field>
                <Field label="ترتيب العرض"><span className="tabular-nums">{service.displayOrder.toLocaleString("ar-u-nu-latn")}</span></Field>
                <Field label="الحالة"><StatusBadge active={service.isActive} /></Field>
                <div className="sm:col-span-2">
                  <Field label="الوصف"><span className="whitespace-pre-line">{service.description || "—"}</span></Field>
                </div>
              </dl>
            </CardContent>
          </Card>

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
            onConfirm={() => setActive.mutate({ id: service.id, isActive: false }, { onSettled: () => setConfirmDisable(false) })}
          />
        </>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">{children}</dd>
    </div>
  );
}
