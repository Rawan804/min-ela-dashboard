import { useState } from "react";
import type { PackageDto, PackagePatch, PropertyCategory, UpdatePackageRequest } from "../api/packages.types";
import { PROPERTY_CATEGORIES } from "../api/packages.types";
import { CATEGORY_LABELS } from "./packageDisplay";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/Select";

type Props = {
  item: PackageDto;
  onClose: () => void;
  /** Receives only the changed fields plus the required `reason`. Rejects with the API error on failure. */
  onSubmit: (request: UpdatePackageRequest) => Promise<unknown>;
};

type NumKey =
  | "minAreaM2" | "maxAreaM2" | "minRooms" | "maxRooms"
  | "includedBoxes" | "includedTrips" | "includedRentalDays" | "displayOrder";
type BoolKey = "inspectionRequired" | "includesPacking" | "includesDisassembly" | "includesAssembly" | "includesArrangement";

/** `decimal` fields accept fractions (areas); everything else is a non-negative integer (spec: "nonnegative counts"). */
const NUM_FIELDS: Array<{ key: NumKey; label: string; decimal?: boolean; nonNegative: boolean }> = [
  { key: "minAreaM2", label: "أقل مساحة (م²)", decimal: true, nonNegative: true },
  { key: "maxAreaM2", label: "أكبر مساحة (م²)", decimal: true, nonNegative: true },
  { key: "minRooms", label: "أقل عدد غرف", nonNegative: true },
  { key: "maxRooms", label: "أكبر عدد غرف", nonNegative: true },
  { key: "includedBoxes", label: "الصناديق المشمولة", nonNegative: true },
  { key: "includedTrips", label: "الرحلات المشمولة", nonNegative: true },
  { key: "includedRentalDays", label: "أيام التأجير المشمولة", nonNegative: true },
  // displayOrder has no documented range, so only integer-ness is checked.
  { key: "displayOrder", label: "ترتيب العرض", nonNegative: false },
];

const BOOL_FIELDS: Array<{ key: BoolKey; label: string }> = [
  { key: "inspectionRequired", label: "تتطلب معاينة" },
  { key: "includesPacking", label: "تشمل التغليف" },
  { key: "includesDisassembly", label: "تشمل فك الأثاث" },
  { key: "includesAssembly", label: "تشمل تركيب الأثاث" },
  { key: "includesArrangement", label: "تشمل الترتيب" },
];

const str = (v: number | null | undefined) => (v == null ? "" : String(v));

export function PackageForm({ item, onClose, onSubmit }: Props) {
  const [nameAr, setNameAr] = useState(item.nameAr);
  const [nameEn, setNameEn] = useState(item.nameEn);
  const [description, setDescription] = useState(item.description ?? "");
  const [category, setCategory] = useState<PropertyCategory | "">(item.propertyCategory ?? "");
  const [nums, setNums] = useState<Record<NumKey, string>>(() =>
    Object.fromEntries(NUM_FIELDS.map((f) => [f.key, str(item[f.key])])) as Record<NumKey, string>,
  );
  const [bools, setBools] = useState<Record<BoolKey, boolean>>(() =>
    Object.fromEntries(BOOL_FIELDS.map((f) => [f.key, Boolean(item[f.key])])) as Record<BoolKey, boolean>,
  );
  const [imageFileId, setImageFileId] = useState(item.imageFileId ?? "");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const next: Record<string, string> = {};
    const patch: PackagePatch = {};

    if (!nameAr.trim()) next.nameAr = "أدخل الاسم بالعربية.";
    else if (nameAr.trim() !== item.nameAr) patch.nameAr = nameAr.trim();
    if (!nameEn.trim()) next.nameEn = "أدخل الاسم بالإنكليزية.";
    else if (nameEn.trim() !== item.nameEn) patch.nameEn = nameEn.trim();
    if (description.trim() !== (item.description ?? "")) patch.description = description.trim();
    if (category && category !== item.propertyCategory) patch.propertyCategory = category;
    if (imageFileId && imageFileId !== (item.imageFileId ?? "")) patch.imageFileId = imageFileId;

    const values: Partial<Record<NumKey, number>> = {};
    for (const field of NUM_FIELDS) {
      const raw = nums[field.key].trim();
      const original = item[field.key];
      if (raw === "") {
        // The spec gives no way to clear a value, so a previously-set number can't be left blank.
        if (original != null) next[field.key] = "أدخل رقماً.";
        continue;
      }
      const pattern = field.decimal ? /^\d+(\.\d+)?$/ : field.nonNegative ? /^\d+$/ : /^-?\d+$/;
      if (!pattern.test(raw)) {
        next[field.key] = field.nonNegative ? (field.decimal ? "أدخل رقماً غير سالب." : "أدخل عدداً صحيحاً غير سالب.") : "أدخل رقماً صحيحاً.";
        continue;
      }
      values[field.key] = Number(raw);
      if (Number(raw) !== original) Object.assign(patch, { [field.key]: Number(raw) });
    }

    const minOverMax = (min: NumKey, max: NumKey) =>
      values[min] !== undefined && values[max] !== undefined && (values[min] as number) > (values[max] as number);
    if (minOverMax("minAreaM2", "maxAreaM2") && !next.maxAreaM2) next.maxAreaM2 = "يجب ألا تقل عن أقل مساحة.";
    if (minOverMax("minRooms", "maxRooms") && !next.maxRooms) next.maxRooms = "يجب ألا تقل عن أقل عدد غرف.";

    for (const field of BOOL_FIELDS) {
      if (bools[field.key] !== Boolean(item[field.key])) patch[field.key] = bools[field.key];
    }

    if (!reason.trim()) next.reason = "اكتب سبب التعديل.";

    setErrors(next);
    setFormError("");
    if (Object.keys(next).length > 0) return;
    if (Object.keys(patch).length === 0) {
      setFormError("لا توجد تغييرات لحفظها.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ ...patch, reason: reason.trim() });
      onClose();
    } catch (error) {
      setFormError(toApiError(error).message); // input preserved
    } finally {
      setSubmitting(false);
    }
  };

  const err = (key: string) => (errors[key] ? <p id={`pkg-${key}-error`} className="text-xs text-destructive">{errors[key]}</p> : null);
  const aria = (key: string) => ({ "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `pkg-${key}-error` : undefined });
  const numInput = (key: NumKey) => {
    const field = NUM_FIELDS.find((f) => f.key === key)!;
    return (
      <div className="space-y-2" key={key}>
        <Label htmlFor={`pkg-${key}`}>{field.label}</Label>
        <Input id={`pkg-${key}`} type="number" inputMode={field.decimal ? "decimal" : "numeric"} step={field.decimal ? "any" : 1}
          min={field.nonNegative ? 0 : undefined} value={nums[key]} onChange={(e) => setNums((s) => ({ ...s, [key]: e.target.value }))} {...aria(key)} />
        {err(key)}
      </div>
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !submitting && onClose()}>
      <DialogContent dir="rtl" className="max-h-[92svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>تعديل الباقة</DialogTitle>
          <DialogDescription>
            الرمز <span dir="ltr" className="font-mono">{item.code}</span> والخدمة المرتبطة ثابتان، ولا يوجد سعر داخل الباقة (الأسعار من التعرفات).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <fieldset className="space-y-4">
            <legend className="mb-1 text-sm font-semibold">معلومات الباقة</legend>
            <p className="-mt-1 text-xs text-muted-foreground">الاسم والوصف والصورة وكيف تظهر الباقة للعميل.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pkg-nameAr">الاسم بالعربية <span aria-hidden="true" className="text-destructive">*</span></Label>
                <Input id="pkg-nameAr" value={nameAr} onChange={(e) => setNameAr(e.target.value)} required aria-required="true" autoFocus {...aria("nameAr")} />
                {err("nameAr")}
              </div>
              <div className="space-y-2">
                <Label htmlFor="pkg-nameEn">الاسم بالإنكليزية <span aria-hidden="true" className="text-destructive">*</span></Label>
                <Input id="pkg-nameEn" dir="ltr" lang="en" className="text-start" value={nameEn} onChange={(e) => setNameEn(e.target.value)} required aria-required="true" {...aria("nameEn")} />
                {err("nameEn")}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pkg-description">الوصف <span className="text-xs font-normal text-muted-foreground">(اختياري)</span></Label>
              <Textarea id="pkg-description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <ImageUploadField fileId={imageFileId} onChange={setImageFileId} alt={nameAr} disabled={submitting} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pkg-category">نوع العقار</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as PropertyCategory)} dir="rtl">
                  <SelectTrigger id="pkg-category" className="h-9 w-full"><SelectValue placeholder="غير محدد" /></SelectTrigger>
                  <SelectContent>
                    {PROPERTY_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{CATEGORY_LABELS[c]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {numInput("displayOrder")}
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="mb-1 text-sm font-semibold">أهلية العقار</legend>
            <p className="-mt-1 text-xs text-muted-foreground">نطاق المساحة وعدد الغرف الذي تناسبه الباقة.</p>
            <div className="grid gap-4 sm:grid-cols-4">
              {numInput("minAreaM2")}{numInput("maxAreaM2")}{numInput("minRooms")}{numInput("maxRooms")}
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="mb-1 text-sm font-semibold">مكوّنات الباقة</legend>
            <p className="-mt-1 text-xs text-muted-foreground">ما يحصل عليه العميل: الكميات المشمولة والخدمات المرافقة.</p>
            <div className="grid gap-4 sm:grid-cols-3">
              {numInput("includedBoxes")}{numInput("includedTrips")}{numInput("includedRentalDays")}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {BOOL_FIELDS.map((f) => (
                <label key={f.key} className="flex cursor-pointer items-center gap-2 text-sm">
                  <input type="checkbox" className="size-4 accent-primary" checked={bools[f.key]}
                    onChange={(e) => setBools((s) => ({ ...s, [f.key]: e.target.checked }))} />
                  {f.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="space-y-2">
            <Label htmlFor="pkg-reason">سبب التعديل <span aria-hidden="true" className="text-destructive">*</span></Label>
            <Textarea id="pkg-reason" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} required aria-required="true" {...aria("reason")} />
            {err("reason")}
          </div>

          {formError && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{formError}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>إلغاء</Button>
            <Button type="submit" disabled={submitting}>{submitting ? "جارٍ الحفظ..." : "حفظ التغييرات"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
