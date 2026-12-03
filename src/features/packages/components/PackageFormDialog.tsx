import { useState } from "react";
import type { CreatePackageInput } from "../types";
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
  onSubmit: (input: CreatePackageInput) => Promise<void>;
};

/** نافذة إنشاء باقة. التعديل يتم من صفحة تفاصيل الباقة. */
export function PackageFormDialog({ open, onOpenChange, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = name.trim();
    const normalizedCode = code.trim().toUpperCase();

    if (normalizedName.length < 2 || normalizedName.length > 120) {
      setError("اسم الباقة يجب أن يكون من 2 إلى 120 حرفاً.");
      return;
    }
    if (!/^[A-Z0-9_]{2,40}$/.test(normalizedCode)) {
      setError("رمز الباقة: من 2 إلى 40 حرفاً إنكليزياً كبيراً أو أرقاماً أو _ .");
      return;
    }
    const order = sortOrder.trim() === "" ? undefined : Number(sortOrder);
    if (order !== undefined && (!Number.isInteger(order) || order < 0)) {
      setError("ترتيب العرض يجب أن يكون رقماً صحيحاً لا يقل عن 0.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await onSubmit({
        code: normalizedCode,
        name: normalizedName,
        description: description.trim(),
        ...(order !== undefined ? { sortOrder: order } : {}),
      });
      onOpenChange(false);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "تعذّر إنشاء الباقة.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="service-form-scroll max-h-[92svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>إنشاء باقة جديدة</DialogTitle>
          <DialogDescription>
            تُنشأ الباقة غير مفعّلة. بعد الإنشاء حدّد المكوّنات المشمولة وغير المشمولة ثم فعّلها.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="package-name">اسم الباقة</Label>
            <Input id="package-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required autoFocus />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="package-code">رمز الباقة</Label>
              <Input
                id="package-code"
                dir="ltr"
                className="text-start font-mono"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="FAMILY"
                maxLength={40}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="package-order">ترتيب العرض (اختياري)</Label>
              <Input id="package-order" type="number" inputMode="numeric" min={0} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
            </div>
          </div>
          <p className="-mt-2 text-xs text-muted-foreground">
            الرمز: حروف إنكليزية كبيرة وأرقام و _ فقط، ولا يمكن تغييره لاحقاً.
          </p>

          <div className="space-y-2">
            <Label htmlFor="package-description">الوصف (اختياري)</Label>
            <Textarea id="package-description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>إلغاء</Button>
            <Button type="submit" disabled={loading}>{loading ? "جارٍ الإنشاء..." : "إنشاء الباقة"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
