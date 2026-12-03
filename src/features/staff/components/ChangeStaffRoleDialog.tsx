import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import { Button } from "@/shared/components/Button";
import { Label } from "@/shared/components/Label";
import { fullName, roleRequiresWarehouse } from "../constants";
import { StaffFieldError, type StaffField } from "../errors";
import type { Role, Staff, Warehouse } from "../types";
import { RoleChoice } from "./RoleChoice";
import { ReasonField } from "./ReasonField";
import { ScrollFade } from "./ScrollFade";
import { WarehouseSelect } from "./WarehouseSelect";

type Props = {
  staff: Staff;
  /** Staff roles only (the CUSTOMER role is never offered). */
  roles: Role[];
  rolesLoading: boolean;
  /** Active warehouses only. */
  warehouses: Warehouse[];
  warehousesLoading: boolean;
  /** Rejects when the request fails (the error toast is shown by the hook). */
  onConfirm: (input: { roleId: number; reason: string; warehouseId?: string }) => Promise<void>;
  onClose: () => void;
};

type FieldErrors = Partial<Record<StaffField, string>>;

export function ChangeStaffRoleDialog({
  staff,
  roles,
  rolesLoading,
  warehouses,
  warehousesLoading,
  onConfirm,
  onClose,
}: Props) {
  const [roleId, setRoleId] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const nextRole = roles.find((role) => String(role.id) === roleId);
  // A role change does not carry a warehouse: it is only asked for when it is missing.
  const needsWarehouse = Boolean(
    nextRole && roleRequiresWarehouse(nextRole.code) && !staff.warehouseId,
  );

  const clear = (field: StaffField) => setErrors((previous) => ({ ...previous, [field]: undefined }));

  const handleConfirm = async () => {
    const found: FieldErrors = {};
    if (!nextRole) found.roleId = "اختر الدور الجديد.";
    if (needsWarehouse && !warehouseId) found.warehouseId = "هذا الدور يتطلب تحديد مستودع.";
    if (!reason.trim()) found.reason = "السبب مطلوب.";
    setErrors(found);
    if (!nextRole || Object.keys(found).length) return;

    setLoading(true);
    try {
      await onConfirm({
        roleId: nextRole.id,
        reason: reason.trim(),
        ...(needsWarehouse ? { warehouseId } : {}),
      });
    } catch (error) {
      if (error instanceof StaffFieldError) setErrors(error.fields);
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !loading && onClose()}>
      <DialogContent dir="rtl" className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>تغيير دور الموظف</DialogTitle>
          <DialogDescription>
            اختر دوراً جديداً لـ «{fullName(staff)}». الأدوار ثابتة في النظام ولا يمكن إنشاء أدوار
            جديدة.
          </DialogDescription>
        </DialogHeader>

        <ScrollFade maxHeightClassName="max-h-[52svh]">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>الدور الجديد</Label>
              <RoleChoice
                name="change-staff-role"
                roles={roles}
                value={roleId}
                onChange={(value) => {
                  setRoleId(value);
                  setErrors({});
                }}
                loading={rolesLoading}
                disabled={loading}
                currentRoleId={staff.role.id}
                invalid={Boolean(errors.roleId)}
              />
              {errors.roleId && <p className="text-xs text-destructive">{errors.roleId}</p>}
            </div>

            {needsWarehouse && (
              <div className="space-y-2">
                <Label htmlFor="change-staff-warehouse">المستودع</Label>
                <WarehouseSelect
                  id="change-staff-warehouse"
                  value={warehouseId}
                  onChange={(value) => {
                    setWarehouseId(value);
                    clear("warehouseId");
                  }}
                  warehouses={warehouses}
                  loading={warehousesLoading || loading}
                  placeholder="اختر المستودع"
                  invalid={Boolean(errors.warehouseId)}
                />
                {errors.warehouseId ? (
                  <p className="text-xs text-destructive">{errors.warehouseId}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    الموظف غير مرتبط بمستودع، وهذا الدور يتطلب مستودعاً.
                  </p>
                )}
              </div>
            )}

            <ReasonField
              id="change-staff-reason"
              value={reason}
              onChange={(value) => {
                setReason(value);
                clear("reason");
              }}
              error={errors.reason}
              disabled={loading}
              rows={2}
            />

            {nextRole && (
              <p className="rounded-lg bg-amber-500/10 p-3 text-sm leading-relaxed text-amber-700 dark:text-amber-400">
                سيتغيّر دوره من «{staff.role.name}» إلى «{nextRole.name}»، وستتغيّر صلاحياته فوراً
                وقد تُراجَع إسناداته القائمة.
                {staff.role.code === "ADMIN" && " يُرفض التغيير إذا كان آخر مدير نشط في النظام."}
              </p>
            )}
          </div>
        </ScrollFade>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            إلغاء
          </Button>
          <Button onClick={handleConfirm} disabled={!nextRole || loading}>
            {loading ? "جارٍ التحديث..." : "تأكيد التغيير"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
