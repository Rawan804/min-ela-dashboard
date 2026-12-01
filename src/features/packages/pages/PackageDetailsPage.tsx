import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Pencil, Power, PowerOff } from "lucide-react";
import { usePackage } from "../hooks/usePackages";
import { usePackageMutations } from "../hooks/usePackageMutations";
import { categoryLabel, range } from "../components/packageDisplay";
import { PackageComponents } from "../components/PackageComponents";
import { CatalogImage } from "@/features/files/components/CatalogImage";
import { PackageForm } from "../components/PackageForm";
import { PackageStatusDialog } from "../components/PackageStatusDialog";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { Skeleton } from "@/shared/components/Skeleton";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/Card";
import { EmptyState, ErrorState } from "@/shared/components/ListStates";
import { toApiError } from "@/shared/api";
import { packagesDataSource } from "@/shared/config/packagesDataSource";

const BackLink = () => (
  <Button variant="outline" className="w-fit" asChild>
    <Link to="/packages"><ArrowRight />كل الباقات</Link>
  </Button>
);

const n = (v: number | null | undefined) => (v == null ? "—" : v.toLocaleString("ar-u-nu-latn"));

export default function PackageDetailsPage() {
  const { packageId = "" } = useParams();
  const query = usePackage(packageId);
  const { update } = usePackageMutations();
  const [editing, setEditing] = useState(false);
  const [toggling, setToggling] = useState(false);
  const item = query.data;

  return (
    <div dir="rtl" className="flex min-w-0 flex-col gap-5 px-4 pb-6 sm:px-6 lg:gap-6 lg:px-8">
      {query.isLoading ? (
        <>
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-10 w-72" />
          <Skeleton className="h-80 w-full rounded-xl" />
        </>
      ) : query.isError ? (
        <>
          <BackLink />
          <ErrorState message={toApiError(query.error).message} onRetry={() => void query.refetch()} />
        </>
      ) : !item ? (
        <>
          <BackLink />
          <EmptyState title="لم يتم العثور على الباقة" hint="قد يكون الرابط غير صحيح." />
        </>
      ) : (
        <>
          <BackLink />
          <PageHeader
            flush
            title={item.nameAr}
            description={item.nameEn}
            actions={
              <>
                {packagesDataSource === "mock" && (
                  <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-800">بيانات تجريبية</Badge>
                )}
                <StatusBadge active={item.isActive} />
                <Button variant="outline" onClick={() => setToggling(true)}>
                  {item.isActive ? <PowerOff /> : <Power />}
                  {item.isActive ? "تعطيل" : "تفعيل"}
                </Button>
                <Button onClick={() => setEditing(true)}><Pencil />تعديل</Button>
              </>
            }
          />

          <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <Card className="self-start">
              <CardHeader><CardTitle className="text-base">معلومات الباقة</CardTitle></CardHeader>
              <CardContent className="space-y-5">
                <CatalogImage fileId={item.imageFileId} alt={item.nameAr} className="aspect-[16/9] w-full rounded-xl" />
                <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                  <Field label="الرمز"><span dir="ltr" className="font-mono text-sm">{item.code}</span></Field>
                  <Field label="الخدمة">النقل الكامل</Field>
                  <Field label="نوع العقار">{categoryLabel(item.propertyCategory)}</Field>
                  <Field label="ترتيب العرض"><span className="tabular-nums">{n(item.displayOrder)}</span></Field>
                  <Field label="المساحة (م²)"><span className="tabular-nums">{range(item.minAreaM2, item.maxAreaM2)}</span></Field>
                  <Field label="عدد الغرف"><span className="tabular-nums">{range(item.minRooms, item.maxRooms)}</span></Field>
                  <div className="sm:col-span-2"><Field label="الوصف"><span className="whitespace-pre-line">{item.description || "—"}</span></Field></div>
                </dl>
              </CardContent>
            </Card>

            <Card className="self-start">
              <CardHeader><CardTitle className="text-base">مكوّنات الباقة</CardTitle></CardHeader>
              <CardContent><PackageComponents item={item} /></CardContent>
            </Card>
          </div>

          {editing && (
            <PackageForm item={item} onClose={() => setEditing(false)} onSubmit={(request) => update.mutateAsync({ id: item.id, request })} />
          )}
          {toggling && (
            <PackageStatusDialog
              packageName={item.nameAr}
              nextActive={!item.isActive}
              onClose={() => setToggling(false)}
              onSubmit={(reason) => update.mutateAsync({ id: item.id, request: { isActive: !item.isActive, reason } })}
            />
          )}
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
