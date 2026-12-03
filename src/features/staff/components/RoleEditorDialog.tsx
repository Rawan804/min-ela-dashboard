import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { Label } from "@/shared/components/Label";
import { Skeleton } from "@/shared/components/Skeleton";
import { toApiError } from "@/shared/api";
import { ROLE_CODE_PATTERN, ROLE_NAME_MAX_LENGTH } from "../constants";
import { StaffFieldError, type StaffField } from "../errors";
import {
  useCreateRole,
  usePermissionsCatalog,
  useRolePermissions,
  useUpdateRolePermissions,
} from "../hooks/useStaff";
import type { Permission, Role, RolePermission } from "../types";
import { PermissionsPicker, type PermissionSelection } from "./PermissionsPicker";

type Props = {
  /** Omit to create a new role. Pass a role to edit its permissions. */
  role?: Role;
  onClose: () => void;
};

type FieldErrors = Partial<Record<StaffField, string>>;

export function RoleEditorDialog({ role, onClose }: Props) {
  const catalog = usePermissionsCatalog();
  // Only needed when editing: the current permissions of the role.
  const current = useRolePermissions(role?.id);
  const ready = catalog.isSuccess && (!role || current.isSuccess);
  const failed = catalog.isError || (role !== undefined && current.isError);
  const error = catalog.error ?? current.error;

  const creating = !role;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir="rtl" className="max-h-[94svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{creating ? "إنشاء دور جديد" : `تعديل صلاحيات «${role.name}»`}</DialogTitle>
          <DialogDescription>
            {creating
              ? "حدّد اسم الدور وصلاحياته. رمز الدور لا يمكن تغييره بعد الإنشاء."
              : "الصلاحيات المحددة هنا تحلّ محل الصلاحيات الحالية بالكامل."}
          </DialogDescription>
        </DialogHeader>

        {ready ? (
          <RoleEditorForm
            role={role}
            catalog={catalog.data}
            currentPermissions={current.data ?? []}
            onClose={onClose}
          />
        ) : failed ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-8 text-center">
            <p className="font-semibold text-destructive">{toApiError(error).message}</p>
            <Button
              variant="outline"
              onClick={() => {
                void catalog.refetch();
                if (role) void current.refetch();
              }}
            >
              إعادة المحاولة
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-12 w-full" />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

type FormProps = {
  role?: Role;
  catalog: Permission[];
  currentPermissions: RolePermission[];
  onClose: () => void;
};

function RoleEditorForm({ role, catalog, currentPermissions, onClose }: FormProps) {
  const createRole = useCreateRole();
  const updatePermissions = useUpdateRolePermissions();
  const creating = !role;

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [requiresWarehouse, setRequiresWarehouse] = useState(role?.requiresWarehouse ?? false);
  const [selection, setSelection] = useState<PermissionSelection>(() =>
    Object.fromEntries(currentPermissions.map((row) => [row.permission.id, row.scope])),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  // Same key while the same data is re-sent, new key as soon as the user edits anything.
  const idempotencyKey = useRef(crypto.randomUUID());
  const touch = () => {
    idempotencyKey.current = crypto.randomUUID();
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (creating) {
      if (!name.trim()) next.name = "اسم الدور مطلوب.";
      if (!ROLE_CODE_PATTERN.test(code.trim())) {
        next.code = "أحرف إنجليزية كبيرة وأرقام و_ فقط (3 إلى 50)، وتبدأ بحرف. مثال: SUPPORT_AGENT";
      }
    }
    const rows = Object.values(selection);
    if (rows.length === 0) next.permissions = "اختر صلاحية واحدة على الأقل.";
    else if (!requiresWarehouse && rows.includes("WAREHOUSE")) {
      next.permissions = "نطاق «سجلات مستودعه» يتطلب أن يكون الدور مرتبطاً بمستودع.";
    }
    return next;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    const permissions = Object.entries(selection).map(([permissionId, scope]) => ({
      permissionId: Number(permissionId),
      scope,
    }));

    setLoading(true);
    try {
      if (creating) {
        await createRole.mutateAsync({
          input: { code: code.trim(), name: name.trim(), requiresWarehouse, permissions },
          idempotencyKey: idempotencyKey.current,
        });
      } else {
        await updatePermissions.mutateAsync({ roleId: role.id, permissions });
      }
      onClose();
    } catch (error) {
      if (error instanceof StaffFieldError) setErrors(error.fields);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {creating ? (
        <>
          <div className="space-y-2">
            <Label htmlFor="role-name">اسم الدور</Label>
            <Input
              id="role-name"
              value={name}
              maxLength={ROLE_NAME_MAX_LENGTH}
              disabled={loading}
              aria-invalid={Boolean(errors.name) || undefined}
              onChange={(event) => {
                touch();
                setName(event.target.value);
                setErrors((previous) => ({ ...previous, name: undefined }));
              }}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="role-code">رمز الدور</Label>
            <Input
              id="role-code"
              dir="ltr"
              value={code}
              maxLength={50}
              disabled={loading}
              placeholder="SUPPORT_AGENT"
              aria-invalid={Boolean(errors.code) || undefined}
              onChange={(event) => {
                touch();
                setCode(event.target.value.toUpperCase().replace(/\s+/g, "_"));
                setErrors((previous) => ({ ...previous, code: undefined }));
              }}
            />
            {errors.code ? (
              <p className="text-xs text-destructive">{errors.code}</p>
            ) : (
              <p className="text-xs text-muted-foreground">يُستخدم داخلياً ولا يمكن تغييره لاحقاً.</p>
            )}
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/70 p-3">
            <input
              type="checkbox"
              className="mt-1 accent-primary"
              checked={requiresWarehouse}
              disabled={loading}
              onChange={(event) => {
                touch();
                setRequiresWarehouse(event.target.checked);
                setErrors((previous) => ({ ...previous, permissions: undefined }));
              }}
            />
            <span>
              <span className="block text-sm font-semibold">الدور مرتبط بمستودع</span>
              <span className="block text-xs text-muted-foreground">
                يُلزَم تحديد مستودع لكل موظف بهذا الدور، ويمكن حصر الصلاحيات بسجلات مستودعه.
              </span>
            </span>
          </label>
        </>
      ) : (
        role.userCount > 0 && (
          <p className="rounded-lg bg-amber-500/10 p-3 text-sm leading-relaxed text-amber-700 dark:text-amber-400">
            التغيير يسري فوراً على {role.userCount.toLocaleString("ar-u-nu-latn")} حساب بهذا الدور.
          </p>
        )
      )}

      <PermissionsPicker
        catalog={catalog}
        value={selection}
        onChange={(next) => {
          touch();
          setSelection(next);
          setErrors((previous) => ({ ...previous, permissions: undefined }));
        }}
        allowWarehouseScope={requiresWarehouse}
        disabled={loading}
        error={errors.permissions}
      />

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
          إلغاء
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "جارٍ الحفظ..." : creating ? "إنشاء الدور" : "حفظ الصلاحيات"}
        </Button>
      </DialogFooter>
    </form>
  );
}
