import { useRef, useState } from "react";
import { Info } from "lucide-react";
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
import {
  COVERED_HELP,
  GOOGLE_PLACE_ID_MAX_LENGTH,
  GOOGLE_PLACE_ID_PATTERN,
  NAME_MAX_LENGTH,
} from "../constants";
import {
  GeographyFieldError,
  GeographyNotFoundError,
  GeographyRuleError,
  type GeographyField,
} from "../errors";
import type { Area, DeliveryZone, Governorate } from "../types";
import { GovernorateSelect } from "./GovernorateSelect";
import { ZoneSelect } from "./ZoneSelect";
import { CoveredBadge } from "./StateBadge";
import { FormAlert } from "./FormAlert";

/** Select values are strings; the page converts ids to numbers before sending. */
export type AreaFormValues = {
  name: string;
  governorateId: string;
  deliveryZoneId: string;
  googlePlaceId: string;
};

type Props = {
  /** Omit to add an area. Pass an area to edit it (its governorate is then read-only). */
  area?: Area;
  /** Governorate name of `area` (looked up by the page when the server does not nest it). */
  governorateName?: string;
  governorates: Governorate[];
  governoratesLoading: boolean;
  zones: DeliveryZone[];
  zonesLoading: boolean;
  /** `idempotencyKey` stays the same while the same data is re-sent and changes on any edit. */
  onSubmit: (values: AreaFormValues, idempotencyKey: string) => Promise<void>;
  onClose: () => void;
};

type FieldErrors = Partial<Record<GeographyField, string>>;

export function AreaFormDialog({
  area,
  governorateName,
  governorates,
  governoratesLoading,
  zones,
  zonesLoading,
  onSubmit,
  onClose,
}: Props) {
  const editing = Boolean(area);
  const [values, setValues] = useState<AreaFormValues>({
    name: area?.name ?? "",
    governorateId: area ? String(area.governorateId) : "",
    deliveryZoneId: area?.deliveryZoneId != null ? String(area.deliveryZoneId) : "",
    googlePlaceId: area?.googlePlaceId ?? "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const idempotencyKey = useRef(crypto.randomUUID());

  const set = (field: keyof AreaFormValues) => (value: string) => {
    idempotencyKey.current = crypto.randomUUID();
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setFormError(null);
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!values.name.trim()) next.name = "اسم الحي مطلوب.";
    if (!editing && !values.governorateId) next.governorateId = "اختر المحافظة.";
    const place = values.googlePlaceId.trim();
    if (place && !GOOGLE_PLACE_ID_PATTERN.test(place)) {
      next.googlePlaceId = "معرّف Google Place غير صالح (أحرف وأرقام و_ و- فقط).";
    }
    return next;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setFormError(null);
    setLoading(true);
    try {
      await onSubmit(
        {
          ...values,
          name: values.name.trim(),
          googlePlaceId: values.googlePlaceId.trim(),
        },
        idempotencyKey.current,
      );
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
      <DialogContent dir="rtl" className="max-h-[92svh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "تعديل الحي" : "إضافة حي"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "المحافظة لا يمكن تغييرها بعد الإضافة."
              : "اربط الحي بمحافظة، ويمكنك ربطه بمنطقة توصيل ومعرّف Google Place."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="area-name">اسم الحي</Label>
            <Input
              id="area-name"
              value={values.name}
              maxLength={NAME_MAX_LENGTH}
              disabled={loading}
              aria-invalid={Boolean(errors.name) || undefined}
              onChange={(event) => set("name")(event.target.value)}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="area-governorate">المحافظة</Label>
            {editing ? (
              <p id="area-governorate" className="rounded-md border border-border/70 bg-muted/40 px-3 py-2 text-sm">
                {governorateName ?? area!.governorateName ?? "—"}
              </p>
            ) : (
              <>
                <GovernorateSelect
                  id="area-governorate"
                  value={values.governorateId}
                  onChange={set("governorateId")}
                  governorates={governorates}
                  loading={governoratesLoading || loading}
                  placeholder="اختر المحافظة"
                  invalid={Boolean(errors.governorateId)}
                />
                {errors.governorateId && (
                  <p className="text-xs text-destructive">{errors.governorateId}</p>
                )}
              </>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="area-zone">منطقة التوصيل (اختياري)</Label>
            <ZoneSelect
              id="area-zone"
              value={values.deliveryZoneId}
              onChange={set("deliveryZoneId")}
              zones={zones}
              loading={zonesLoading || loading}
              placeholder="بدون منطقة توصيل"
              invalid={Boolean(errors.deliveryZoneId)}
            />
            {errors.deliveryZoneId && (
              <p className="text-xs text-destructive">{errors.deliveryZoneId}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="area-place-id">معرّف Google Place (اختياري)</Label>
            <Input
              id="area-place-id"
              dir="ltr"
              value={values.googlePlaceId}
              maxLength={GOOGLE_PLACE_ID_MAX_LENGTH}
              disabled={loading}
              placeholder="ChIJ..."
              aria-invalid={Boolean(errors.googlePlaceId) || undefined}
              onChange={(event) => set("googlePlaceId")(event.target.value)}
            />
            {errors.googlePlaceId && (
              <p className="text-xs text-destructive">{errors.googlePlaceId}</p>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-border/70 bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <div className="space-y-1.5">
              <p>{COVERED_HELP}</p>
              {editing && (
                <p className="flex items-center gap-2">
                  الحالة الحالية: <CoveredBadge covered={area!.isCovered} />
                </p>
              )}
            </div>
          </div>
          <FormAlert message={formError} />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              إلغاء
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "جارٍ الحفظ..." : editing ? "حفظ التعديلات" : "إضافة الحي"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
