import { useState } from "react";
import type { CreateServiceInput } from "../types";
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
import { Textarea } from "@/shared/components/Textarea";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateServiceInput) => Promise<void>;
};

/** نافذة إضافة خدمة جديدة. التعديل يتم من صفحة تفاصيل الخدمة. */
export function ServiceFormDialog({ open, onOpenChange, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [bookingMode, setBookingMode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = name.trim();
    const normalizedCode = code.trim().toUpperCase();

    if (normalizedName.length < 2 || normalizedName.length > 120) {
      setError("اسم الخدمة يجب أن يكون من 2 إلى 120 حرفاً.");
      return;
    }
    if (!/^[A-Z0-9_]{2,40}$/.test(normalizedCode)) {
      setError("رمز الخدمة: من 2 إلى 40 حرفاً إنكليزياً كبيراً أو أرقاماً أو _ .");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await onSubmit({
        code: normalizedCode,
        name: normalizedName,
        description: description.trim(),
        ...(bookingMode.trim() ? { bookingMode: bookingMode.trim() } : {}),
      });
      onOpenChange(false);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "تعذّر حفظ الخدمة.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="service-form-scroll max-h-[92svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>إضافة خدمة جديدة</DialogTitle>
          <DialogDescription>
            تُنشأ الخدمة غير مفعّلة. بعد الإنشاء أضف مكوّناتها ثم فعّلها.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="service-name">اسم الخدمة</Label>
            <Input id="service-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required autoFocus />
          </div>

          <div className="space-y-2">
            <Label htmlFor="service-code">رمز الخدمة</Label>
            <Input
              id="service-code"
              dir="ltr"
              className="text-start font-mono"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="LAUNDRY"
              maxLength={40}
              aria-describedby="service-code-hint"
              required
            />
            <p id="service-code-hint" className="text-xs text-muted-foreground">
              حروف إنكليزية كبيرة وأرقام و _ فقط، ولا يمكن تغييره لاحقاً.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="service-description">الوصف (اختياري)</Label>
            <Textarea id="service-description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="service-booking-mode">نمط الحجز (اختياري)</Label>
            <Input id="service-booking-mode" value={bookingMode} onChange={(e) => setBookingMode(e.target.value)} placeholder="مثال: Scheduled" />
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>إلغاء</Button>
            <Button type="submit" disabled={loading}>{loading ? "جارٍ الحفظ..." : "إضافة الخدمة"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
