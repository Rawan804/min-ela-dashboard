import { useState } from "react";
import type { ServiceDto, ServicePatch } from "../api/services.types";
import { toApiError } from "@/shared/api";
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
import { ImageUploadField } from "@/features/files/components/ImageUploadField";

type Props = {
  service: ServiceDto;
  onOpenChange: (open: boolean) => void;
  /** Receives ONLY the changed fields (PATCH semantics). Rejects with the API error on failure. */
  onSubmit: (patch: ServicePatch) => Promise<unknown>;
};

type Errors = Partial<Record<"nameAr" | "nameEn" | "displayOrder", string>>;

/**
 * Edit form for PATCH /admin/services/{serviceId}.
 * Editable: nameAr, nameEn, description, displayOrder. `slug` is fixed (spec ADM-020).
 * `isActive` has its own action. `imageFileId` comes from the upload flow in features/files.
 */
export function ServiceForm({ service, onOpenChange, onSubmit }: Props) {
  const [nameAr, setNameAr] = useState(service.nameAr);
  const [nameEn, setNameEn] = useState(service.nameEn);
  const [description, setDescription] = useState(service.description ?? "");
  const [displayOrder, setDisplayOrder] = useState(String(service.displayOrder));
  const [imageFileId, setImageFileId] = useState(service.imageFileId ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const next: Errors = {};
    const ar = nameAr.trim();
    const en = nameEn.trim();
    const order = displayOrder.trim();
    if (!ar) next.nameAr = "أدخل الاسم بالعربية.";
    if (!en) next.nameEn = "أدخل الاسم بالإنكليزية.";
    if (!/^-?\d+$/.test(order)) next.displayOrder = "أدخل رقماً صحيحاً.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const patch: ServicePatch = {};
    if (ar !== service.nameAr) patch.nameAr = ar;
    if (en !== service.nameEn) patch.nameEn = en;
    if (description.trim() !== (service.description ?? "")) patch.description = description.trim();
    if (Number(order) !== service.displayOrder) patch.displayOrder = Number(order);
    if (imageFileId && imageFileId !== (service.imageFileId ?? "")) patch.imageFileId = imageFileId;

    if (Object.keys(patch).length === 0) {
      setFormError("لا توجد تغييرات لحفظها.");
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      await onSubmit(patch);
      onOpenChange(false);
    } catch (error) {
      // Input is preserved so the user can retry without retyping.
      setFormError(toApiError(error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !submitting && onOpenChange(open)}>
      <DialogContent dir="rtl" className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>تعديل الخدمة</DialogTitle>
          <DialogDescription>
            المعرّف النصي (slug) ثابت ولا يمكن تغييره. التغييرات تنطبق على الطلبات الجديدة فقط.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="service-name-ar">الاسم بالعربية <span aria-hidden="true" className="text-destructive">*</span></Label>
              <Input id="service-name-ar" value={nameAr} onChange={(e) => setNameAr(e.target.value)} required aria-required="true"
                aria-invalid={Boolean(errors.nameAr)} aria-describedby={errors.nameAr ? "service-name-ar-error" : undefined} autoFocus />
              {errors.nameAr && <p id="service-name-ar-error" className="text-xs text-destructive">{errors.nameAr}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="service-name-en">الاسم بالإنكليزية <span aria-hidden="true" className="text-destructive">*</span></Label>
              <Input id="service-name-en" dir="ltr" lang="en" className="text-start" value={nameEn} onChange={(e) => setNameEn(e.target.value)} required aria-required="true"
                aria-invalid={Boolean(errors.nameEn)} aria-describedby={errors.nameEn ? "service-name-en-error" : undefined} />
              {errors.nameEn && <p id="service-name-en-error" className="text-xs text-destructive">{errors.nameEn}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="service-description">الوصف <span className="text-xs font-normal text-muted-foreground">(اختياري)</span></Label>
            <Textarea id="service-description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <ImageUploadField fileId={imageFileId} onChange={setImageFileId} alt={nameAr} disabled={submitting} />

          <div className="space-y-2 sm:w-1/2">
            <Label htmlFor="service-display-order">ترتيب العرض <span aria-hidden="true" className="text-destructive">*</span></Label>
            <Input id="service-display-order" type="number" inputMode="numeric" step={1} value={displayOrder} onChange={(e) => setDisplayOrder(e.target.value)}
              aria-invalid={Boolean(errors.displayOrder)} aria-describedby={errors.displayOrder ? "service-order-error" : undefined} />
            {errors.displayOrder && <p id="service-order-error" className="text-xs text-destructive">{errors.displayOrder}</p>}
          </div>

          {formError && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{formError}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>إلغاء</Button>
            <Button type="submit" disabled={submitting}>{submitting ? "جارٍ الحفظ..." : "حفظ التغييرات"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
