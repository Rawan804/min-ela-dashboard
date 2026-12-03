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
import { fullName } from "../constants";
import { StaffFieldError, type StaffField } from "../errors";
import type { Staff, Warehouse } from "../types";
import { ReasonField } from "./ReasonField";
import { WarehouseSelect } from "./WarehouseSelect";

type Props = {
  staff: Staff;
  /** Active warehouses only. */
  warehouses: Warehouse[];
  warehousesLoading: boolean;
  currentWarehouseName: string;
  /** Rejects when the request fails (the error toast is shown by the hook). */
  onConfirm: (input: { warehouseId: string; reason: string }) => Promise<void>;
  onClose: () => void;
};

type FieldErrors = Partial<Record<StaffField, string>>;

export function ChangeStaffWarehouseDialog({
  staff,
  warehouses,
  warehousesLoading,
  currentWarehouseName,
  onConfirm,
  onClose,
}: Props) {
  const [warehouseId, setWarehouseId] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const options = warehouses.filter((warehouse) => warehouse.id !== staff.warehouseId);
  const clear = (field: StaffField) => setErrors((previous) => ({ ...previous, [field]: undefined }));

  const handleConfirm = async () => {
    const found: FieldErrors = {};
    if (!warehouseId) found.warehouseId = "اختر المستودع الجديد.";
    if (!reason.trim()) found.reason = "السبب مطلوب.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      await onConfirm({ warehouseId, reason: reason.trim() });
    } catch (error) {
      if (error instanceof StaffFieldError) setErrors(error.fields);
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !loading && onClose()}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>تغيير مستودع الموظف</DialogTitle>
          <DialogDescription>
            «{fullName(staff)}» مرتبط حالياً بـ {currentWarehouseName}. تُفحص الإسنادات القائمة قبل
            التغيير.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="change-warehouse">المستودع الجديد</Label>
            <WarehouseSelect
              id="change-warehouse"
              value={warehouseId}
              onChange={(value) => {
                setWarehouseId(value);
                clear("warehouseId");
              }}
              warehouses={options}
              loading={warehousesLoading || loading}
              placeholder="اختر المستودع"
              invalid={Boolean(errors.warehouseId)}
            />
            {errors.warehouseId ? (
              <p className="text-xs text-destructive">{errors.warehouseId}</p>
            ) : (
              <p className="text-xs text-muted-foreground">المستودعات الفعّالة فقط.</p>
            )}
          </div>

          <ReasonField
            id="change-warehouse-reason"
            value={reason}
            onChange={(value) => {
              setReason(value);
              clear("reason");
            }}
            error={errors.reason}
            disabled={loading}
            rows={2}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            إلغاء
          </Button>
          <Button onClick={handleConfirm} disabled={!warehouseId || loading}>
            {loading ? "جارٍ التحديث..." : "تأكيد التغيير"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
