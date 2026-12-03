
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  Pencil,
  Power,
  PowerOff,
  Package as PackageIcon,
  Home,
  Ruler,
  DoorOpen,
  Layers3,
} from "lucide-react";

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
import { EmptyState, ErrorState } from "@/shared/components/ListStates";
import { toApiError } from "@/shared/api";
import { packagesDataSource } from "@/shared/config/packagesDataSource";

const BackLink = () => (
  <Button variant="outline" className="w-fit" asChild>
    <Link to="/packages">
      <ArrowRight />
      كل الباقات
    </Link>
  </Button>
);

const n = (v: number | null | undefined) =>
  v == null ? "—" : v.toLocaleString("ar-u-nu-latn");

export default function PackageDetailsPage() {
  const { packageId = "" } = useParams();
  const query = usePackage(packageId);
  const { update } = usePackageMutations();

  const [editing, setEditing] = useState(false);
  const [toggling, setToggling] = useState(false);

  const item = query.data;

  return (
    <div
      dir="rtl"
      className="feature-page"
    >
      {query.isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-12 w-72" />
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      ) : query.isError ? (
        <>
          <BackLink />
          <ErrorState
            message={toApiError(query.error).message}
            onRetry={() => void query.refetch()}
          />
        </>
      ) : !item ? (
        <>
          <BackLink />
          <EmptyState
            title="لم يتم العثور على الباقة"
            hint="قد يكون الرابط غير صحيح."
          />
        </>
      ) : (
        <>
          <BackLink />

          <PageHeader
            flush
            title={item.nameAr}
            description="تفاصيل الباقة ومعلوماتها والمكوّنات المشمولة ضمن خدمة النقل الكامل."
            actions={
              <div className="flex flex-wrap items-center gap-2">
                {packagesDataSource === "mock" && (
                  <Badge
                    variant="outline"
                    className="border-amber-500/30 bg-amber-500/10 text-amber-800"
                  >
                    بيانات تجريبية
                  </Badge>
                )}

                <StatusBadge
                  label={item.isActive ? "نشطة" : "غير نشطة"}
                  tone={item.isActive ? "success" : "muted"}
                />

                <Button
                  variant="outline"
                  onClick={() => setToggling(true)}
                >
                  {item.isActive ? <PowerOff /> : <Power />}
                  {item.isActive ? "تعطيل الباقة" : "تفعيل الباقة"}
                </Button>

                <Button onClick={() => setEditing(true)}>
                  <Pencil />
                  تعديل الباقة
                </Button>
              </div>
            }
          />

          {/* Package overview */}
          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              {/* Image */}
              <div className="relative min-h-[260px] bg-muted/40 p-4 sm:p-6 lg:min-h-[340px]">
                <div className="flex h-full min-h-[260px] items-center justify-center overflow-hidden rounded-xl bg-background">
                  <CatalogImage
                    fileId={item.imageFileId}
                    alt={item.nameAr}
                    className="h-full min-h-[260px] w-full object-contain"
                  />
                </div>

                <div className="absolute right-8 top-8">
                  <Badge className="gap-1.5 bg-background/90 text-foreground shadow-sm backdrop-blur">
                    <PackageIcon className="h-3.5 w-3.5" />
                    باقة نقل متكاملة
                  </Badge>
                </div>
              </div>

              {/* Main information */}
              <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
                <div className="mb-6">
                  <p className="mb-2 text-xs font-semibold tracking-wide text-primary">
                    نظرة عامة على الباقة
                  </p>

                  <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {item.nameAr}
                  </h2>

                  {item.nameEn && (
                    <p dir="ltr" className="mt-2 text-right text-sm text-muted-foreground">
                      {item.nameEn}
                    </p>
                  )}
                </div>

                {item.description && (
                  <p className="mb-7 max-w-2xl whitespace-pre-line text-sm leading-7 text-muted-foreground">
                    {item.description}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <InfoTile
                    icon={<Home />}
                    label="نوع العقار"
                    value={categoryLabel(item.propertyCategory)}
                  />

                  <InfoTile
                    icon={<Ruler />}
                    label="المساحة"
                    value={`${range(item.minAreaM2, item.maxAreaM2)} م²`}
                  />

                  <InfoTile
                    icon={<DoorOpen />}
                    label="عدد الغرف"
                    value={range(item.minRooms, item.maxRooms)}
                  />

                  <InfoTile
                    icon={<Layers3 />}
                    label="ترتيب العرض"
                    value={n(item.displayOrder)}
                  />
                </div>
              </div>
            </div>

            {/* Package metadata */}
            <div className="grid gap-4 border-t border-border bg-muted/20 px-5 py-4 sm:grid-cols-3 sm:px-8">
              <Metadata label="رمز الباقة">
                <span dir="ltr" className="font-mono text-sm">
                  {item.code}
                </span>
              </Metadata>

              <Metadata label="الخدمة المرتبطة">
                <span>النقل الكامل</span>
              </Metadata>

              <Metadata label="حالة الباقة">
                <StatusBadge
                  label={item.isActive ? "نشطة" : "غير نشطة"}
                  tone={item.isActive ? "success" : "muted"}
                />
              </Metadata>
            </div>
          </section>

          {/* Package components */}
          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-5 sm:px-7">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <PackageIcon className="h-4 w-4" />
                  </div>

                  <h2 className="text-lg font-bold text-foreground">
                    مكوّنات الباقة
                  </h2>
                </div>

                <p className="mt-2 text-sm text-muted-foreground">
                  تفاصيل العناصر والخدمات المشمولة ضمن هذه الباقة.
                </p>
              </div>

              <Badge variant="outline">محتويات الباقة</Badge>
            </div>

            <div className="p-5 sm:p-7">
              <PackageComponents item={item} />
            </div>
          </section>

          {editing && (
            <PackageForm
              item={item}
              onClose={() => setEditing(false)}
              onSubmit={(request) =>
                update.mutateAsync({ id: item.id, request })
              }
            />
          )}

          {toggling && (
            <PackageStatusDialog
              packageName={item.nameAr}
              nextActive={!item.isActive}
              onClose={() => setToggling(false)}
              onSubmit={(reason) =>
                update.mutateAsync({
                  id: item.id,
                  request: {
                    isActive: !item.isActive,
                    reason,
                  },
                })
              }
            />
          )}
        </>
      )}
    </div>
  );
}

function InfoTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-3.5 transition-colors hover:bg-muted/40">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>

      <div className="min-w-0 space-y-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="break-words text-sm font-semibold text-foreground">
          {value}
        </p>
      </div>
    </div>
  );
}

function Metadata({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="text-sm font-medium text-foreground">{children}</div>
    </div>
  );
}
