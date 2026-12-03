import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Eye,
  MoreHorizontal,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  getIdentityHints,
  useChangeStaffRole,
  useChangeStaffWarehouse,
  useCreateStaff,
  useStaffList,
  useStaffRoles,
  useUpdateStaffStatus,
  useWarehouseLookup,
  useWarehouses,
} from "../hooks/useStaff";
import { StaffFormDialog, type StaffFormValues } from "../components/StaffFormDialog";
import { StaffStatusDialog } from "../components/StaffStatusDialog";
import { ChangeStaffRoleDialog } from "../components/ChangeStaffRoleDialog";
import { ChangeStaffWarehouseDialog } from "../components/ChangeStaffWarehouseDialog";
import { StaffStatusBadge } from "../components/StaffStatusBadge";
import { StaffAvatar } from "../components/StaffAvatar";
import { StatusSelect } from "../components/StatusSelect";
import { WarehouseSelect } from "../components/WarehouseSelect";
import { PageScrollFade } from "../components/PageScrollFade";
import {
  PAGE_SIZE,
  SEARCH_DEBOUNCE_MS,
  SEARCH_MAX_LENGTH,
  formatNumber,
  fullName,
  isCurrentUser,
  isStaffRoleCode,
  isStaffStatus,
} from "../constants";
import type { Staff, StaffRoleCode, StaffStatus } from "../types";
import { toApiError } from "@/shared/api";
import { useAuth } from "@/features/auth";
import { paths } from "@/app/navigation";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { Input } from "@/shared/components/Input";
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

type RoleFilter = "all" | StaffRoleCode;
type DialogState = { kind: "status" | "role" | "warehouse"; member: Staff } | null;

const stop = (event: React.SyntheticEvent) => event.stopPropagation();

type RowActionsProps = {
  name: string;
  self: boolean;
  onDetails: () => void;
  onRole: () => void;
  onWarehouse: () => void;
  onStatus: () => void;
};

function RowActions({ name, self, onDetails, onRole, onWarehouse, onStatus }: RowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`إجراءات ${name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={stop}>
        <DropdownMenuItem onClick={onDetails}>
          <Eye />
          عرض التفاصيل
        </DropdownMenuItem>
        {!self && (
          <>
            <DropdownMenuItem onClick={onRole}>
              <ShieldCheck />
              تغيير الدور
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onWarehouse}>
              <Building2 />
              تغيير المستودع
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onStatus}>
              <ShieldAlert />
              تغيير الحالة
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function StaffPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();

  // Filters and page live in the URL: ?role=&status=&warehouse=&q=&page=
  const roleParam = searchParams.get("role");
  const statusParam = searchParams.get("status");
  const roleFilter: RoleFilter = isStaffRoleCode(roleParam) ? roleParam : "all";
  const statusFilter: StaffStatus | "" = isStaffStatus(statusParam) ? statusParam : "";
  const warehouseFilter = searchParams.get("warehouse") ?? "";
  const qParam = searchParams.get("q") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const staff = useStaffList({
    page,
    limit: PAGE_SIZE,
    role: roleFilter === "all" ? undefined : roleFilter,
    status: statusFilter || undefined,
    warehouseId: warehouseFilter || undefined,
    search: qParam || undefined,
  });
  const { data, isLoading, isError, isPlaceholderData, refetch } = staff;
  const rows = data?.data ?? [];
  const total = data?.meta.total ?? 0;
  const totalPages = Math.max(1, data?.meta.totalPages ?? 1);

  const roles = useStaffRoles();
  const warehouses = useWarehouses();
  const warehouseName = useWarehouseLookup();
  const activeWarehouses = (warehouses.data ?? []).filter((item) => item.isActive);
  const create = useCreateStaff();
  const updateStatus = useUpdateStaffStatus();
  const changeRole = useChangeStaffRole();
  const changeWarehouse = useChangeStaffWarehouse();

  const [formOpen, setFormOpen] = useState(() => searchParams.get("create") === "1");
  const [dialog, setDialog] = useState<DialogState>(null);
  const [search, setSearch] = useState(qParam);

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

  // The search request is sent 300 ms after the last keystroke, trimmed, never empty.
  useEffect(() => {
    const next = search.trim();
    if (next === qParam) return;
    const timer = setTimeout(
      () => updateParams({ q: next || null, page: null }),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [search, qParam, updateParams]);

  const hasFilters =
    roleFilter !== "all" || Boolean(statusFilter) || Boolean(warehouseFilter) || Boolean(qParam);
  const detailsPath = (member: Staff) => `/${paths.staff}/${member.id}`;
  const openDetails = (member: Staff) => navigate(detailsPath(member));

  const clearFilters = () => {
    setSearch("");
    updateParams({ role: null, status: null, warehouse: null, q: null, page: null });
  };

  const saveStaff = async (values: StaffFormValues, idempotencyKey: string) => {
    await create.mutateAsync({
      idempotencyKey,
      input: {
        identityRef: values.identityRef,
        roleId: Number(values.roleId),
        ...(values.warehouseId ? { warehouseId: values.warehouseId } : {}),
      },
    });
  };

  const confirmStatus = async (status: StaffStatus, reason: string) => {
    if (dialog?.kind !== "status") return;
    await updateStatus.mutateAsync({ id: dialog.member.id, status, reason });
    setDialog(null);
  };

  const confirmRole = async (input: { roleId: number; reason: string; warehouseId?: string }) => {
    if (dialog?.kind !== "role") return;
    await changeRole.mutateAsync({ id: dialog.member.id, ...input });
    setDialog(null);
  };

  const confirmWarehouse = async (input: { warehouseId: string; reason: string }) => {
    if (dialog?.kind !== "warehouse") return;
    await changeWarehouse.mutateAsync({ id: dialog.member.id, ...input });
    setDialog(null);
  };

  const actionsFor = (member: Staff, self: boolean) => ({
    self,
    name: fullName(member),
    onDetails: () => openDetails(member),
    onRole: () => setDialog({ kind: "role", member }),
    onWarehouse: () => setDialog({ kind: "warehouse", member }),
    onStatus: () => setDialog({ kind: "status", member }),
  });

  return (
    <>
      <div
        dir="rtl"
        className="flex min-w-0 flex-col gap-5 px-4 pb-24 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:px-6 lg:gap-6 lg:px-8"
      >
        <PageHeader
          flush
          title="الموظفون"
          description="إدارة حسابات الموظفين وأدوارهم ومستودعاتهم وحالتها."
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

        <section className="flex flex-col gap-3">
          <div className="staff-no-scrollbar min-w-0 overflow-x-auto">
            <Tabs
              value={roleFilter}
              onValueChange={(value) =>
                updateParams({ role: value === "all" ? null : value, page: null })
              }
            >
              <TabsList>
                <TabsTrigger value="all">الكل</TabsTrigger>
                {(roles.data ?? []).map((role) => (
                  <TabsTrigger key={role.id} value={role.code}>
                    {role.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={search}
                maxLength={SEARCH_MAX_LENGTH}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="ابحث بالاسم أو الإيميل أو الهاتف"
                aria-label="بحث في الموظفين"
                className="ps-9"
                autoComplete="off"
              />
            </div>
            <div className="w-full sm:w-44">
              <StatusSelect
                value={statusFilter}
                onChange={(value) => updateParams({ status: value || null, page: null })}
                aria-label="تصفية حسب الحالة"
              />
            </div>
            <div className="w-full sm:w-52">
              <WarehouseSelect
                value={warehouseFilter}
                onChange={(value) => updateParams({ warehouse: value || null, page: null })}
                warehouses={warehouses.data ?? []}
                loading={warehouses.isLoading}
                placeholder="كل المستودعات"
                aria-label="تصفية حسب المستودع"
              />
            </div>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                مسح الفلاتر
              </Button>
            )}
            {data && !isError && (
              <p
                aria-live="polite"
                className="text-sm text-muted-foreground tabular-nums sm:ms-auto"
              >
                {formatNumber(total)} موظف
              </p>
            )}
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
              {staff.error ? toApiError(staff.error).message : "تعذّر تحميل الموظفين."}
            </p>
            <Button variant="outline" onClick={() => refetch()}>
              إعادة المحاولة
            </Button>
          </div>
        ) : rows.length === 0 ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <Users className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {hasFilters
                ? "لا يوجد موظفون يطابقون البحث أو التصفية."
                : "لا يوجد موظفون حتى الآن. أضف أول موظف."}
            </p>
            {hasFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                مسح الفلاتر
              </Button>
            ) : (
              <Button onClick={() => setFormOpen(true)}>
                <Plus />
                إضافة موظف
              </Button>
            )}
          </div>
        ) : (
          <section
            aria-label="الموظفون"
            aria-busy={isPlaceholderData}
            className={`transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}
          >
            {/* Phones: cards, no sideways scrolling. */}
            <ul className="grid gap-3 md:hidden">
              {rows.map((member) => {
                const self = isCurrentUser(authUser, member);
                const name = fullName(member);
                return (
                  <li key={member.id} className="rounded-xl border border-border/70 bg-card/75 p-4">
                    <div className="flex items-start gap-3">
                      <StaffAvatar name={name} />
                      <div className="min-w-0 flex-1">
                        <Link
                          to={detailsPath(member)}
                          className="rounded-sm font-semibold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {name}
                        </Link>
                        {self && (
                          <span className="ms-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
                            أنت
                          </span>
                        )}
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {member.role.name} · {warehouseName(member.warehouseId)}
                        </p>
                      </div>
                      <RowActions {...actionsFor(member, self)} />
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <StaffStatusBadge status={member.status} />
                      <span dir="ltr" className="text-xs text-muted-foreground">
                        {member.employeeNo}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="staff-no-scrollbar hidden overflow-hidden rounded-xl border border-border/70 bg-card/75 md:block">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="min-w-64 text-right">الموظف</TableHead>
                    <TableHead className="min-w-32 text-right">الرقم الوظيفي</TableHead>
                    <TableHead className="min-w-36 text-right">الدور</TableHead>
                    <TableHead className="min-w-44 text-right">المستودع</TableHead>
                    <TableHead className="min-w-28 text-right">الحالة</TableHead>
                    <TableHead className="w-16 text-center">
                      <span className="sr-only">إجراءات</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((member, index) => {
                    const self = isCurrentUser(authUser, member);
                    const name = fullName(member);
                    return (
                      <TableRow
                        key={member.id}
                        onClick={() => openDetails(member)}
                        className="group cursor-pointer transition-colors hover:bg-muted/50 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:fill-mode-both"
                        style={{ animationDelay: `${index * 30}ms` }}
                      >
                        <TableCell className="min-w-64 py-3">
                          <div className="flex items-center gap-3">
                            <StaffAvatar name={name} />
                            <div className="min-w-0">
                              <Link
                                to={detailsPath(member)}
                                onClick={stop}
                                className="rounded-sm font-semibold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                {name}
                              </Link>
                              {self && (
                                <span className="ms-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
                                  أنت
                                </span>
                              )}
                              <p
                                dir="ltr"
                                className="mt-0.5 truncate text-end text-xs text-muted-foreground"
                              >
                                {member.email ?? "—"}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell dir="ltr" className="text-end text-sm text-muted-foreground">
                          {member.employeeNo}
                        </TableCell>
                        <TableCell className="text-sm">{member.role.name}</TableCell>
                        <TableCell className="text-sm">{warehouseName(member.warehouseId)}</TableCell>
                        <TableCell>
                          <StaffStatusBadge status={member.status} />
                        </TableCell>
                        <TableCell className="text-center" onClick={stop}>
                          <RowActions {...actionsFor(member, self)} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <nav
              aria-label="التنقل بين الصفحات"
              className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/75 px-4 py-3"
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
                صفحة {formatNumber(page)} من {formatNumber(totalPages)}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isPlaceholderData}
                onClick={() => updateParams({ page: String(page + 1) })}
              >
                التالي
                <ChevronLeft />
              </Button>
            </nav>
          </section>
        )}

        <PageScrollFade />
      </div>

      {formOpen && (
        <StaffFormDialog
          key="new-staff"
          open
          onOpenChange={(open) => !open && setFormOpen(false)}
          roles={roles.data ?? []}
          rolesLoading={roles.isLoading}
          warehouses={activeWarehouses}
          warehousesLoading={warehouses.isLoading}
          identityHints={getIdentityHints()}
          onSubmit={saveStaff}
        />
      )}
      {dialog?.kind === "status" && (
        <StaffStatusDialog
          key={`status-${dialog.member.id}`}
          staff={dialog.member}
          onConfirm={confirmStatus}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "role" && (
        <ChangeStaffRoleDialog
          key={`role-${dialog.member.id}`}
          staff={dialog.member}
          roles={roles.data ?? []}
          rolesLoading={roles.isLoading}
          warehouses={activeWarehouses}
          warehousesLoading={warehouses.isLoading}
          onConfirm={confirmRole}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === "warehouse" && (
        <ChangeStaffWarehouseDialog
          key={`warehouse-${dialog.member.id}`}
          staff={dialog.member}
          warehouses={activeWarehouses}
          warehousesLoading={warehouses.isLoading}
          currentWarehouseName={warehouseName(dialog.member.warehouseId)}
          onConfirm={confirmWarehouse}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
