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
import {
  STAFF_STATUSES,
  fullName,
  staffStatusDescriptions,
  staffStatusLabels,
} from "../constants";
import { StaffFieldError } from "../errors";
import type { Staff, StaffStatus } from "../types";
import { RadioCard } from "./RadioCard";
import { ReasonField } from "./ReasonField";

type Props = {
  staff: Staff;
  /** Rejects when the request fails (the error toast is shown by the hook). */
  onConfirm: (status: StaffStatus, reason: string) => Promise<void>;
  onClose: () => void;
};

export function StaffStatusDialog({ staff, onConfirm, onClose }: Props) {
  // The allowed transitions are decided by the backend (409 INVALID_STATE_TRANSITION).
  const options = STAFF_STATUSES.filter((status) => status !== staff.status);
  const [target, setTarget] = useState<StaffStatus>(options[0]);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [loading, setLoading] = useState(false);

  const name = fullName(staff);
  const warning =
    target === "ACTIVE"
      ? `سيتمكن «${name}» من تسجيل الدخول من جديد.`
      : staff.role.code === "ADMIN"
        ? "سيُمنع وصوله فوراً. يُرفض التغيير إذا كان آخر مدير نشط في النظام."
        : "سيُمنع وصوله فوراً، حتى لو كانت جلسته الحالية صالحة.";

  const handleConfirm = async () => {
    if (!reason.trim()) {
      setReasonError("السبب مطلوب.");
      return;
    }
    setLoading(true);
    setReasonError("");
    try {
      await onConfirm(target, reason.trim());
    } catch (error) {
      if (error instanceof StaffFieldError && error.fields.reason) {
        setReasonError(error.fields.reason);
      }
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !loading && onClose()}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>تغيير حالة الحساب</DialogTitle>
          <DialogDescription>
            اختر الحالة الجديدة لحساب «{name}». الحساب لا يُحذف أبداً ويمكن إعادة تفعيله في أي وقت.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <fieldset className="space-y-2" disabled={loading}>
            <legend className="sr-only">الحالة الجديدة</legend>
            {options.map((status) => (
              <RadioCard
                key={status}
                name="staff-status"
                value={status}
                checked={target === status}
                onChange={(value) => setTarget(value as StaffStatus)}
                title={staffStatusLabels[status]}
                description={staffStatusDescriptions[status]}
              />
            ))}
          </fieldset>

          <ReasonField
            id="staff-status-reason"
            value={reason}
            onChange={(value) => {
              setReason(value);
              setReasonError("");
            }}
            error={reasonError}
            disabled={loading}
          />

          <p
            className={`rounded-lg p-3 text-sm leading-relaxed ${
              target === "ACTIVE"
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
            }`}
          >
            {warning}
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            إلغاء
          </Button>
          <Button
            variant={target === "ACTIVE" ? "default" : "destructive"}
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? "جارٍ التحديث..." : "تأكيد"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
