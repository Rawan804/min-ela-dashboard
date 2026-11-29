import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, ChevronLeft, CircleSlash2, Pencil, ShieldCheck } from "lucide-react";
import {
  useChangeUserRole,
  useRoles,
  useUpdateUser,
  useUpdateUserStatus,
  useUser,
} from "../hooks/useUsers";
import { UserFormDialog, type UserFormValues } from "../components/UserFormDialog";
import { ChangeRoleDialog } from "../components/ChangeRoleDialog";
import { UserStatusDialog } from "../components/UserStatusDialog";
import { UserStatusBadge } from "../components/UserStatusBadge";
import { UserAvatar } from "../components/UserAvatar";
import { dateFormatter, isCurrentUser, type UserStatus } from "../constants";
import { toApiError } from "@/shared/api";
import { useAuth } from "@/features/auth";
import { paths } from "@/app/navigation";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { Skeleton } from "@/shared/components/Skeleton";
import { Card, CardContent } from "@/shared/components/Card";

type Dialogs = "edit" | "role" | "status" | null;

export default function UserDetailsPage() {
  const { userId } = useParams<{ userId: string }>();
  const { user: authUser } = useAuth();
  const user = useUser(userId);
  const roles = useRoles();
  const update = useUpdateUser();
  const changeRole = useChangeUserRole();
  const updateStatus = useUpdateUserStatus();
  const [dialog, setDialog] = useState<Dialogs>(null);

  const data = user.data;
  const self = data ? isCurrentUser(authUser, data) : false;
  const close = () => setDialog(null);

  const saveUser = async (values: UserFormValues) => {
    if (!data) return;
    await update.mutateAsync({
      id: data.id,
      input: { fullName: values.fullName, email: values.email, phone: values.phone },
    });
  };

  const confirmStatus = () => {
    if (!data) return;
    const status: UserStatus = data.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    updateStatus.mutate({ id: data.id, status }, { onSuccess: close });
  };

  const confirmRole = (roleId: string) => {
    if (!data) return;
    changeRole.mutate({ id: data.id, roleId }, { onSuccess: close });
  };

  return (
    <>
      <div
        dir="rtl"
        className="flex min-w-0 flex-col gap-5 px-4 pb-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:px-6 lg:gap-6 lg:px-8"
      >
        <nav aria-label="مسار التنقل" className="-mb-2">
          <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <li>
              <Link
                to={`/${paths.users}`}
                className="rounded-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                المستخدمون
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronLeft className="size-4" />
            </li>
            <li aria-current="page" className="font-medium text-foreground">
              {data?.fullName ?? "…"}
            </li>
          </ol>
        </nav>

        <PageHeader
          flush
          title={data ? data.fullName : "تفاصيل المستخدم"}
          description="بيانات الحساب والدور والحالة."
          actions={
            <Badge variant="outline" className="border-brand-coral/30 bg-brand-coral/10 text-brand-coral">
              بيانات تجريبية
            </Badge>
          }
        />

        {user.isLoading ? (
          <div className="space-y-3 rounded-xl border border-border/70 bg-card/70 p-5">
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-14 w-full" />
            ))}
          </div>
        ) : user.isError || !data ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <p className="font-semibold text-destructive">
              {user.error ? toApiError(user.error).message : "تعذّر تحميل بيانات المستخدم."}
            </p>
            <Button variant="outline" onClick={() => void user.refetch()}>إعادة المحاولة</Button>
          </div>
        ) : (
          <Card className="border-border/70 bg-card/80 py-0 shadow-none">
            <CardContent className="space-y-6 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <UserAvatar name={data.fullName} className="size-16 text-2xl" />
                  <div>
                    <p className="text-lg font-semibold">
                      {data.fullName}
                      {self && (
                        <span className="ms-2 rounded-full bg-primary/10 px-2 py-0.5 align-middle text-xs text-primary">
                          أنت
                        </span>
                      )}
                    </p>
                    <div className="mt-1.5">
                      <UserStatusBadge status={data.status} />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" onClick={() => setDialog("edit")}>
                    <Pencil />
                    تعديل
                  </Button>
                  <Button variant="outline" onClick={() => setDialog("role")}>
                    <ShieldCheck />
                    تغيير الدور
                  </Button>
                  <Button
                    variant={data.status === "ACTIVE" ? "destructive" : "default"}
                    disabled={self}
                    title={self ? "لا يمكنك تعطيل حسابك الحالي." : undefined}
                    onClick={() => setDialog("status")}
                  >
                    {data.status === "ACTIVE" ? <CircleSlash2 /> : <CheckCircle2 />}
                    {data.status === "ACTIVE" ? "تعطيل الحساب" : "تفعيل الحساب"}
                  </Button>
                </div>
              </div>

              {self && (
                <p className="text-xs text-muted-foreground">
                  لا يمكنك تعطيل حسابك الحالي.
                </p>
              )}

              <dl className="grid gap-5 border-t border-border/70 pt-5 sm:grid-cols-2">
                <div className="min-w-0">
                  <dt className="text-sm text-muted-foreground">البريد الإلكتروني</dt>
                  <dd dir="ltr" className="mt-1 truncate text-end text-sm">{data.email}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">رقم الهاتف</dt>
                  <dd dir="ltr" className="mt-1 text-end text-sm">{data.phone || "—"}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">الدور</dt>
                  <dd className="mt-1 text-sm">{data.role.displayName ?? data.role.name}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">تاريخ الإنشاء</dt>
                  <dd className="mt-1 text-sm">
                    {data.createdAt ? dateFormatter.format(new Date(data.createdAt)) : "—"}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        )}
      </div>

      {data && dialog === "edit" && (
        <UserFormDialog
          key={`edit-${data.id}`}
          open
          onOpenChange={(open) => !open && close()}
          user={data}
          roles={roles.data ?? []}
          rolesLoading={roles.isLoading}
          onSubmit={saveUser}
        />
      )}
      {data && dialog === "role" && (
        <ChangeRoleDialog
          user={data}
          roles={roles.data ?? []}
          rolesLoading={roles.isLoading}
          pending={changeRole.isPending}
          onConfirm={confirmRole}
          onClose={close}
        />
      )}
      {data && dialog === "status" && (
        <UserStatusDialog
          user={data}
          pending={updateStatus.isPending}
          onConfirm={confirmStatus}
          onClose={close}
        />
      )}
    </>
  );
}
