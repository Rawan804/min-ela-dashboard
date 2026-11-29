import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  CircleSlash2,
  CheckCircle2,
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  useChangeUserRole,
  useCreateUser,
  useRoles,
  useUpdateUser,
  useUpdateUserStatus,
  useUsers,
} from "../hooks/useUsers";
import { UserFormDialog, type UserFormValues } from "../components/UserFormDialog";
import { ChangeRoleDialog } from "../components/ChangeRoleDialog";
import { UserStatusDialog } from "../components/UserStatusDialog";
import { UserStatusBadge } from "../components/UserStatusBadge";
import { UserAvatar } from "../components/UserAvatar";
import { RoleSelect } from "../components/RoleSelect";
import { PAGE_SIZE, dateFormatter, isCurrentUser, isUserStatus, type UserStatus } from "../constants";
import { toApiError } from "@/shared/api";
import { useAuth } from "@/features/auth";
import type { User } from "@/shared/types";
import { paths } from "@/app/navigation";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { Skeleton } from "@/shared/components/Skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/DropdownMenu";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/Tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/Table";

type UserFilter = "all" | UserStatus;

const stop = (event: React.SyntheticEvent) => event.stopPropagation();

export default function UsersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();

  const statusParam = searchParams.get("status");
  const filter: UserFilter = isUserStatus(statusParam) ? statusParam : "all";
  const roleId = searchParams.get("roleId") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const users = useUsers({
    page,
    limit: PAGE_SIZE,
    status: filter === "all" ? undefined : filter,
    roleId: roleId || undefined,
  });
  const { data = [], isLoading, isError, isPlaceholderData, refetch } = users;
  const roles = useRoles();
  const create = useCreateUser();
  const update = useUpdateUser();
  const changeRole = useChangeUserRole();
  const updateStatus = useUpdateUserStatus();

  const [formOpen, setFormOpen] = useState(() => searchParams.get("create") === "1");
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [roleTarget, setRoleTarget] = useState<User | null>(null);
  const [statusTarget, setStatusTarget] = useState<User | null>(null);

  const updateParams = useCallback(
    (patch: Record<string, string | null>) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(patch)) {
            if (value === null || value === "") next.delete(key);
            else next.set(key, value);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  useEffect(() => {
    if (searchParams.get("create") !== "1") return;
    updateParams({ create: null });
  }, [searchParams, updateParams]);

  const hasNext = data.length === PAGE_SIZE;
  const hasFilters = filter !== "all" || Boolean(roleId);
  const openDetails = (user: User) => navigate(`/${paths.users}/${user.id}`);

  const saveUser = async (values: UserFormValues) => {
    if (editTarget) {
      await update.mutateAsync({
        id: editTarget.id,
        input: { fullName: values.fullName, email: values.email, phone: values.phone },
      });
    } else {
      await create.mutateAsync({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        roleId: values.roleId,
        ...(values.phone ? { phone: values.phone } : {}),
      });
    }
  };

  const closeForm = (open: boolean) => {
    if (open) return;
    setFormOpen(false);
    setEditTarget(null);
  };

  const confirmStatus = () => {
    if (!statusTarget) return;
    const status: UserStatus = statusTarget.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    updateStatus.mutate(
      { id: statusTarget.id, status },
      { onSuccess: () => setStatusTarget(null) },
    );
  };

  const confirmRole = (newRoleId: string) => {
    if (!roleTarget) return;
    changeRole.mutate(
      { id: roleTarget.id, roleId: newRoleId },
      { onSuccess: () => setRoleTarget(null) },
    );
  };

  return (
    <>
      <div
        dir="rtl"
        className="flex min-w-0 flex-col gap-5 px-4 pb-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:px-6 lg:gap-6 lg:px-8"
      >
        <PageHeader
          flush
          title="المستخدمون"
          description="إدارة حسابات الموظفين وأدوارهم وحالتها."
          actions={
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-brand-coral/30 bg-brand-coral/10 text-brand-coral">
                بيانات تجريبية
              </Badge>
              <Button onClick={() => setFormOpen(true)}>
                <Plus />
                إضافة موظف
              </Button>
            </div>
          }
        />

        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            value={filter}
            onValueChange={(value) =>
              updateParams({ status: value === "all" ? null : value, page: null })
            }
          >
            <TabsList>
              <TabsTrigger value="all">كل المستخدمين</TabsTrigger>
              <TabsTrigger value="ACTIVE">نشطون</TabsTrigger>
              <TabsTrigger value="INACTIVE">غير نشطين</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="w-full sm:max-w-xs">
            <RoleSelect
              value={roleId}
              onChange={(value) => updateParams({ roleId: value || null, page: null })}
              roles={roles.data ?? []}
              loading={roles.isLoading}
              placeholder="كل الأدوار"
              aria-label="تصفية حسب الدور"
            />
          </div>
        </section>

        {isLoading ? (
          <div className="space-y-3 rounded-xl border border-border/70 bg-card/70 p-5">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-14 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <p className="font-semibold text-destructive">
              {users.error ? toApiError(users.error).message : "تعذّر تحميل المستخدمين."}
            </p>
            <Button variant="outline" onClick={() => refetch()}>إعادة المحاولة</Button>
          </div>
        ) : data.length === 0 ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <Users className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {hasFilters
                ? "لا يوجد مستخدمون يطابقون التصفية."
                : "لا يوجد مستخدمون حتى الآن. أضف أول موظف."}
            </p>
            {!hasFilters && (
              <Button onClick={() => setFormOpen(true)}><Plus />إضافة موظف</Button>
            )}
          </div>
        ) : (
          <section
            aria-label="جدول المستخدمين"
            aria-busy={isPlaceholderData}
            className={`overflow-hidden rounded-xl border border-border/70 bg-card/75 transition-opacity ${
              isPlaceholderData ? "opacity-60" : ""
            }`}
          >
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="min-w-64 text-right">المستخدم</TableHead>
                  <TableHead className="min-w-36 text-right">الدور</TableHead>
                  <TableHead className="min-w-36 text-right">الهاتف</TableHead>
                  <TableHead className="min-w-28 text-right">الحالة</TableHead>
                  <TableHead className="min-w-32 text-right">تاريخ الإنشاء</TableHead>
                  <TableHead className="w-16 text-center">
                    <span className="sr-only">إجراءات</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((user, index) => {
                  const self = isCurrentUser(authUser, user);
                  return (
                    <TableRow
                      key={user.id}
                      onClick={() => openDetails(user)}
                      className="group cursor-pointer transition-colors hover:bg-muted/50 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:fill-mode-both"
                      style={{ animationDelay: `${index * 35}ms` }}
                    >
                      <TableCell className="min-w-64 py-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={user.fullName} />
                          <div className="min-w-0">
                            <Link
                              to={`/${paths.users}/${user.id}`}
                              onClick={stop}
                              className="rounded-sm font-semibold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {user.fullName}
                            </Link>
                            {self && (
                              <span className="ms-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
                                أنت
                              </span>
                            )}
                            <p dir="ltr" className="mt-0.5 truncate text-end text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {user.role.displayName ?? user.role.name}
                      </TableCell>
                      <TableCell dir="ltr" className="text-end text-sm text-muted-foreground">
                        {user.phone || "—"}
                      </TableCell>
                      <TableCell>
                        <UserStatusBadge status={user.status} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {user.createdAt ? dateFormatter.format(new Date(user.createdAt)) : "—"}
                      </TableCell>
                      <TableCell className="text-center" onClick={stop}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label={`إجراءات ${user.fullName}`}>
                              <MoreHorizontal />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" onClick={stop}>
                            <DropdownMenuItem onClick={() => openDetails(user)}>
                              <Eye />عرض التفاصيل
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setEditTarget(user)}>
                              <Pencil />تعديل البيانات
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setRoleTarget(user)}>
                              <ShieldCheck />تغيير الدور
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={self}
                              variant={user.status === "ACTIVE" ? "destructive" : "default"}
                              onClick={() => setStatusTarget(user)}
                            >
                              {user.status === "ACTIVE" ? <CircleSlash2 /> : <CheckCircle2 />}
                              {user.status === "ACTIVE" ? "تعطيل الحساب" : "تفعيل الحساب"}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <nav
              aria-label="التنقل بين الصفحات"
              className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || isPlaceholderData}
                onClick={() => updateParams({ page: page - 1 > 1 ? String(page - 1) : null })}
              >
                <ChevronRight />
                السابق
              </Button>
              <span className="text-sm text-muted-foreground tabular-nums">
                صفحة {page.toLocaleString("ar-u-nu-latn")}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={!hasNext || isPlaceholderData}
                onClick={() => updateParams({ page: String(page + 1) })}
              >
                التالي
                <ChevronLeft />
              </Button>
            </nav>
          </section>
        )}
      </div>

      {formOpen && !editTarget && (
        <UserFormDialog
          key="new-user"
          open
          onOpenChange={closeForm}
          user={null}
          roles={roles.data ?? []}
          rolesLoading={roles.isLoading}
          onSubmit={saveUser}
        />
      )}
      {editTarget && (
        <UserFormDialog
          key={`edit-${editTarget.id}`}
          open
          onOpenChange={closeForm}
          user={editTarget}
          roles={roles.data ?? []}
          rolesLoading={roles.isLoading}
          onSubmit={saveUser}
        />
      )}
      {roleTarget && (
        <ChangeRoleDialog
          key={`role-${roleTarget.id}`}
          user={roleTarget}
          roles={roles.data ?? []}
          rolesLoading={roles.isLoading}
          pending={changeRole.isPending}
          onConfirm={confirmRole}
          onClose={() => setRoleTarget(null)}
        />
      )}
      {statusTarget && (
        <UserStatusDialog
          key={`status-${statusTarget.id}`}
          user={statusTarget}
          pending={updateStatus.isPending}
          onConfirm={confirmStatus}
          onClose={() => setStatusTarget(null)}
        />
      )}
    </>
  );
}
