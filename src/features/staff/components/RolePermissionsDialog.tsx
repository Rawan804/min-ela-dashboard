import { useMemo } from "react";
import { Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import { Badge } from "@/shared/components/Badge";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";
import { toApiError } from "@/shared/api";
import { permissionGroupLabels, permissionScopeLabels } from "../constants";
import { useRolePermissions } from "../hooks/useStaff";
import type { Role, RolePermission } from "../types";

type Props = {
  role: Role;
  /** Opens the editor. Not offered for locked roles. */
  onEdit: () => void;
  onClose: () => void;
};

/** Groups by the part of the code before the first dot: `order.view` goes under `order`. */
function groupPermissions(items: RolePermission[]) {
  const groups = new Map<string, RolePermission[]>();
  for (const item of items) {
    const key = item.permission.code.split(".")[0];
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()]
    .map(([key, list]) => ({
      key,
      label: permissionGroupLabels[key] ?? key,
      items: [...list].sort((a, b) => a.permission.name.localeCompare(b.permission.name, "ar")),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "ar"));
}

export function RolePermissionsDialog({ role, onEdit, onClose }: Props) {
  const permissions = useRolePermissions(role.id);
  const groups = useMemo(() => groupPermissions(permissions.data ?? []), [permissions.data]);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir="rtl" className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>صلاحيات دور «{role.name}»</DialogTitle>
          <DialogDescription>
            {role.locked
              ? "صلاحيات هذا الدور مقفلة ولا يمكن تعديلها. "
              : ""}
            كل صلاحية مرتبطة بنطاق يحدد على أي سجلات تنطبق.
          </DialogDescription>
        </DialogHeader>

        {permissions.isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-12 w-full" />
            ))}
          </div>
        ) : permissions.isError ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-8 text-center">
            <p className="font-semibold text-destructive">
              {toApiError(permissions.error).message}
            </p>
            <Button variant="outline" onClick={() => void permissions.refetch()}>
              إعادة المحاولة
            </Button>
          </div>
        ) : groups.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            لا توجد صلاحيات مسجّلة لهذا الدور بعد.
          </p>
        ) : (
          <div className="space-y-5">
            {groups.map((group) => (
              <section key={group.key} aria-label={group.label} className="space-y-2">
                <h3 className="text-sm font-semibold">{group.label}</h3>
                <ul className="divide-y divide-border/70 rounded-xl border border-border/70">
                  {group.items.map(({ permission, scope }) => (
                    <li
                      key={permission.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm">{permission.name}</p>
                        <p dir="ltr" className="mt-0.5 truncate text-end text-xs text-muted-foreground">
                          {permission.code}
                        </p>
                      </div>
                      <Badge variant="outline" className="shrink-0">
                        {permissionScopeLabels[scope] ?? scope}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        {!role.locked && (
          <DialogFooter>
            <Button variant="outline" onClick={onEdit} disabled={permissions.isLoading}>
              <Pencil />
              تعديل الصلاحيات
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
