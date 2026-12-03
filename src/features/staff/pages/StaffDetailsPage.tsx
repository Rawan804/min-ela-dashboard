import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Building2, ChevronLeft, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  useChangeStaffRole,
  useChangeStaffWarehouse,
  useRoleGrants,
  useStaffMember,
  useStaffRoles,
  useUpdateStaffStatus,
  useWarehouseLookup,
  useWarehouses,
} from "../hooks/useStaff";
import { StaffStatusDialog } from "../components/StaffStatusDialog";
import { ChangeStaffRoleDialog } from "../components/ChangeStaffRoleDialog";
import { ChangeStaffWarehouseDialog } from "../components/ChangeStaffWarehouseDialog";
import { RoleGrantsDialog } from "../components/RoleGrantsDialog";
import { StaffStatusBadge } from "../components/StaffStatusBadge";
import { StaffAvatar } from "../components/StaffAvatar";
import { PageScrollFade } from "../components/PageScrollFade";
import {
  formatNumber,
  fullName,
  groupByModule,
  isCurrentUser,
  permissionScopeLabels,
  roleMeta,
  roleRequiresWarehouse,
} from "../constants";
import { StaffNotFoundError } from "../errors";
import type { StaffStatus } from "../types";
import { toApiError } from "@/shared/api";
import { useAuth } from "@/features/auth";
import { paths } from "@/app/navigation";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { Skeleton } from "@/shared/components/Skeleton";
import { Card, CardContent } from "@/shared/components/Card";

type DialogKind = "status" | "role" | "warehouse" | "grants" | null;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm">{children}</dd>
    </div>
  );
}

export default function StaffDetailsPage() {
  const { staffId } = useParams<{ staffId: string }>();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const member = useStaffMember(staffId);
  const updateStatus = useUpdateStaffStatus();
  const changeRole = useChangeStaffRole();
  const changeWarehouse = useChangeStaffWarehouse();
  const roles = useStaffRoles();
  const warehouses = useWarehouses();
  const warehouseName = useWarehouseLookup();
  const [dialog, setDialog] = useState<DialogKind>(null);

  const data = member.data;
  const grants = useRoleGrants(data?.role.id);
  const grantGroups = useMemo(
    () =>
      groupByModule(
        grants.data ?? [],
        (item) => item.permissionCode,
        (item) => item.permissionCode,
      ),
    [grants.data],
  );
  const activeWarehouses = (warehouses.data ?? []).filter((item) => item.isActive);
  const self = data ? isCurrentUser(authUser, data) : false;
  const name = data ? fullName(data) : "";
  const notFound = member.error instanceof StaffNotFoundError;

  const confirmStatus = async (status: StaffStatus, reason: string) => {
    if (!data) return;
    await updateStatus.mutateAsync({ id: data.id, status, reason });
    setDialog(null);
  };

  const confirmRole = async (input: { roleId: number; reason: string; warehouseId?: string }) => {
    if (!data) return;
    await changeRole.mutateAsync({ id: data.id, ...input });
    setDialog(null);
  };

  const confirmWarehouse = async (input: { warehouseId: string; reason: string }) => {
    if (!data) return;
    await changeWarehouse.mutateAsync({ id: data.id, ...input });
    setDialog(null);
  };

  return (
    <>
      <div
        dir="rtl"
        className="flex min-w-0 flex-col gap-5 px-4 pb-24 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:px-6 lg:gap-6 lg:px-8"
      >
        <nav aria-label="مسار التنقل" className="-mb-2">
          <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <li>
              <Link
                to={`/${paths.staff}`}
                className="rounded-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                الموظفون
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronLeft className="size-4" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">
              {data ? name : "…"}
            </li>
          </ol>
        </nav>

        <PageHeader
          flush
          title={data ? name : "تفاصيل الموظف"}
          description="بيانات الحساب والدور والمستودع والحالة."
          actions={
            <Badge variant="outline" className="border-brand-coral/30 bg-brand-coral/10 text-brand-coral">
              بيانات تجريبية
            </Badge>
          }
        />

        {member.isLoading ? (
          <div className="space-y-3 rounded-xl border border-border/70 bg-card/70 p-5">
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-14 w-full" />
            ))}
          </div>
        ) : notFound ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <p className="font-semibold">الموظف غير موجود.</p>
            <Button variant="outline" onClick={() => navigate(`/${paths.staff}`)}>
              العودة إلى قائمة الموظفين
            </Button>
          </div>
        ) : member.isError || !data ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <p className="font-semibold text-destructive">
              {member.error ? toApiError(member.error).message : "تعذّر تحميل بيانات الموظف."}
            </p>
            <Button variant="outline" onClick={() => void member.refetch()}>
              إعادة المحاولة
            </Button>
          </div>
        ) : (
          <>
            <Card className="border-border/70 bg-card/80 py-0 shadow-none">
              <CardContent className="space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <StaffAvatar name={name} className="size-16 text-2xl" />
                    <div>
                      <p className="text-lg font-semibold">
                        {name}
                        {self && (
                          <span className="ms-2 rounded-full bg-primary/10 px-2 py-0.5 align-middle text-xs text-primary">
                            أنت
                          </span>
                        )}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <StaffStatusBadge status={data.status} />
                        <Badge variant="outline">{data.role.name}</Badge>
                        <span dir="ltr" className="text-xs text-muted-foreground">
                          {data.employeeNo}
                        </span>
                      </div>
                    </div>
                  </div>

                  {!self && (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" onClick={() => setDialog("role")}>
                        <ShieldCheck />
                        تغيير الدور
                      </Button>
                      <Button variant="outline" onClick={() => setDialog("warehouse")}>
                        <Building2 />
                        تغيير المستودع
                      </Button>
                      <Button variant="outline" onClick={() => setDialog("status")}>
                        <ShieldAlert />
                        تغيير الحالة
                      </Button>
                    </div>
                  )}
                </div>

                {self && (
                  <p className="text-xs text-muted-foreground">
                    لا يمكنك تغيير دور أو مستودع أو حالة حسابك الحالي.
                  </p>
                )}
              </CardContent>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="border-border/70 bg-card/80 py-0 shadow-none">
                <CardContent className="space-y-4 p-5 sm:p-6">
                  <h2 className="text-sm font-semibold">بيانات الحساب</h2>
                  <dl className="grid gap-5 sm:grid-cols-2">
                    <Field label="البريد الإلكتروني">
                      <span dir="ltr" className="block truncate text-end">
                        {data.email ?? "—"}
                      </span>
                    </Field>
                    <Field label="رقم الهاتف">
                      <span dir="ltr" className="block text-end">
                        {data.phone ?? "—"}
                      </span>
                    </Field>
                    <Field label="الرقم الوظيفي">
                      <span dir="ltr" className="block text-end">
                        {data.employeeNo || "—"}
                      </span>
                    </Field>
                    <Field label="الحالة">
                      <StaffStatusBadge status={data.status} />
                    </Field>
                  </dl>
                  {(data.email === null || data.phone === null) && (
                    <p className="text-xs text-muted-foreground">
                      بيانات الاتصال تظهر حسب صلاحياتك.
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="border-border/70 bg-card/80 py-0 shadow-none">
                <CardContent className="space-y-4 p-5 sm:p-6">
                  <h2 className="text-sm font-semibold">الدور والمستودع</h2>
                  <dl className="grid gap-5 sm:grid-cols-2">
                    <Field label="الدور">{data.role.name}</Field>
                    <Field label="نطاق الوصول">
                      {permissionScopeLabels[roleMeta[data.role.code].scope]}
                    </Field>
                    <Field label="المستودع">{warehouseName(data.warehouseId)}</Field>
                    <Field label="المستودع للدور">
                      {roleRequiresWarehouse(data.role.code) ? "مطلوب" : "اختياري"}
                    </Field>
                  </dl>
                </CardContent>
              </Card>
            </div>

            <Card className="border-border/70 bg-card/80 py-0 shadow-none">
              <CardContent className="space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold">صلاحيات الدور</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {roleMeta[data.role.code].description}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setDialog("grants")}>
                    عرض كل الصلاحيات
                  </Button>
                </div>

                {grants.isLoading ? (
                  <div className="flex flex-wrap gap-2">
                    {[0, 1, 2, 3].map((chip) => (
                      <Skeleton key={chip} className="h-7 w-24 rounded-full" />
                    ))}
                  </div>
                ) : grants.isError ? (
                  <p className="text-xs text-destructive">{toApiError(grants.error).message}</p>
                ) : grantGroups.length === 0 ? (
                  <p className="text-sm text-muted-foreground">لا توجد صلاحيات مسجّلة لهذا الدور.</p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {grantGroups.map((group) => (
                      <li
                        key={group.key}
                        className="rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs"
                      >
                        {group.label}
                        <span className="ms-1.5 text-muted-foreground tabular-nums">
                          {formatNumber(group.items.length)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </>
        )}

        <PageScrollFade />
      </div>

      {data && dialog === "role" && (
        <ChangeStaffRoleDialog
          key={`role-${data.id}`}
          staff={data}
          roles={roles.data ?? []}
          rolesLoading={roles.isLoading}
          warehouses={activeWarehouses}
          warehousesLoading={warehouses.isLoading}
          onConfirm={confirmRole}
          onClose={() => setDialog(null)}
        />
      )}
      {data && dialog === "warehouse" && (
        <ChangeStaffWarehouseDialog
          key={`warehouse-${data.id}`}
          staff={data}
          warehouses={activeWarehouses}
          warehousesLoading={warehouses.isLoading}
          currentWarehouseName={warehouseName(data.warehouseId)}
          onConfirm={confirmWarehouse}
          onClose={() => setDialog(null)}
        />
      )}
      {data && dialog === "status" && (
        <StaffStatusDialog
          key={`status-${data.id}`}
          staff={data}
          onConfirm={confirmStatus}
          onClose={() => setDialog(null)}
        />
      )}
      {data && dialog === "grants" && (
        <RoleGrantsDialog key={`grants-${data.role.id}`} role={data.role} onClose={() => setDialog(null)} />
      )}
    </>
  );
}
