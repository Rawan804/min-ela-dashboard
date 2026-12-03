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
import { GeographyFieldError, GeographyNotFoundError, GeographyRuleError } from "../errors";
import type { Governorate } from "../types";
import { FormAlert } from "./FormAlert";

type Props = {
  governorate: Governorate;
  /** Rejects when the request fails. */
  onConfirm: (isActive: boolean) => Promise<void>;
  onClose: () => void;
};

export function GovernorateStatusDialog({ governorate, onConfirm, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const activate = !governorate.isActive;

  const handleConfirm = async () => {
    setLoading(true);
    setFormError(null);
    try {
      await onConfirm(activate);
    } catch (error) {
      if (
        error instanceof GeographyRuleError ||
        error instanceof GeographyFieldError ||
        error instanceof GeographyNotFoundError
      ) {
        setFormError(error.message);
      }
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !loading && onClose()}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{activate ? "تفعيل المحافظة" : "تعطيل المحافظة"}</DialogTitle>
          <DialogDescription>محافظة «{governorate.name}»</DialogDescription>
        </DialogHeader>

        <p
          className={`rounded-lg p-3 text-sm leading-relaxed ${
            activate
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
          }`}
        >
          {activate
            ? "ستظهر المحافظة للاختيار من جديد، وقد تتغيّر تغطية أحيائها."
            : "لن تظهر المحافظة للاختيار، وقد تتغيّر تغطية أحيائها. الطلبات القائمة لا تتأثر."}
        </p>
        <FormAlert message={formError} />

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            إلغاء
          </Button>
          <Button
            variant={activate ? "default" : "destructive"}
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
