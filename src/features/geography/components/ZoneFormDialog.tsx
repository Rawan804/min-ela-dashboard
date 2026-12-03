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
import { NAME_MAX_LENGTH } from "../constants";
import {
  GeographyFieldError,
  GeographyNotFoundError,
  GeographyRuleError,
  type GeographyField,
} from "../errors";
import type { DeliveryZone } from "../types";
import { FormAlert } from "./FormAlert";

export type ZoneFormValues = { name: string; isServiceable: boolean };

type Props = {
  /** Omit to create a zone. Pass a zone to edit its name and `isServiceable`. */
  zone?: DeliveryZone;
  /** `idempotencyKey` stays the same while the same data is re-sent and changes on any edit. */
  onSubmit: (values: ZoneFormValues, idempotencyKey: string) => Promise<void>;
  onClose: () => void;
};

type FieldErrors = Partial<Record<GeographyField, string>>;

export function ZoneFormDialog({ zone, onSubmit, onClose }: Props) {
  const editing = Boolean(zone);
  const [name, setName] = useState(zone?.name ?? "");
  const [isServiceable, setIsServiceable] = useState(zone?.isServiceable ?? true);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const idempotencyKey = useRef(crypto.randomUUID());

  const serviceableChanged = editing && zone!.isServiceable !== isServiceable;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrors({ name: "اسم المنطقة مطلوب." });
      return;
    }
    setErrors({});
    setFormError(null);
    setLoading(true);
    try {
      await onSubmit({ name: trimmed, isServiceable }, idempotencyKey.current);
      onClose();
    } catch (error) {
      if (error instanceof GeographyFieldError) setErrors(error.fields);
      else if (error instanceof GeographyRuleError || error instanceof GeographyNotFoundError) {
        setFormError(error.message);
      }
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !loading && onClose()}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "تعديل منطقة التوصيل" : "إنشاء منطقة توصيل"}</DialogTitle>
          <DialogDescription>
            منطقة التوصيل تحدد تغطية الأحياء المرتبطة بها، ويُستخدم اسمها في التعرفات.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="zone-name">اسم المنطقة</Label>
            <Input
              id="zone-name"
              value={name}
              maxLength={NAME_MAX_LENGTH}
              disabled={loading}
              aria-invalid={Boolean(errors.name) || undefined}
              onChange={(event) => {
                idempotencyKey.current = crypto.randomUUID();
                setName(event.target.value);
                setErrors((previous) => ({ ...previous, name: undefined }));
                setFormError(null);
              }}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/70 p-3">
            <input
              type="checkbox"
              className="mt-1 accent-primary"
              checked={isServiceable}
              disabled={loading}
              onChange={(event) => {
                idempotencyKey.current = crypto.randomUUID();
                setIsServiceable(event.target.checked);
                setFormError(null);
              }}
            />
            <span>
              <span className="block text-sm font-semibold">قابلة للخدمة</span>
              <span className="block text-xs text-muted-foreground">
                عند التعطيل لا تُقبل طلبات جديدة لأحياء هذه المنطقة.
              </span>
            </span>
          </label>
          {errors.isServiceable && <p className="text-xs text-destructive">{errors.isServiceable}</p>}

          {serviceableChanged && (
            <p className="rounded-lg bg-amber-500/10 p-3 text-sm leading-relaxed text-amber-700 dark:text-amber-400">
              التغيير يسري على الطلبات الجديدة فقط، والاتفاقات القائمة لا تتغيّر.
            </p>
          )}
          <FormAlert message={formError} />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              إلغاء
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "جارٍ الحفظ..." : editing ? "حفظ التعديلات" : "إنشاء المنطقة"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
