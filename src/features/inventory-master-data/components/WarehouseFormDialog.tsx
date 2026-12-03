import { ADDRESS_MAX_LENGTH, CODE_MAX_LENGTH, CODE_PATTERN, NAME_MAX_LENGTH, REASON_MAX_LENGTH } from "../constants";
import { useDialogForm } from "../hooks/useDialogForm";
import type { AreaRef, Warehouse } from "../types";
import { Label } from "@/shared/components/Label";
import { CheckboxCard } from "./CheckboxCard";
import { FormDialog } from "./FormDialog";
import { SelectField } from "./SelectField";
import { TextField } from "./TextField";

export type WarehouseFormValues = {
  code: string;
  name: string;
  areaId: string;
  addressLine: string;
  latitude: string;
  longitude: string;
  isActive: boolean;
  reason: string;
};

type Props = {
  /** Omit to create. */
  warehouse?: Warehouse;
  areas: AreaRef[];
  areasLoading: boolean;
  onSubmit: (values: WarehouseFormValues, idempotencyKey: string) => Promise<void>;
  onClose: () => void;
};

const outside = (value: string, limit: number) =>
  value.trim() === "" || !Number.isFinite(Number(value)) || Math.abs(Number(value)) > limit;

export function WarehouseFormDialog({ warehouse, areas, areasLoading, onSubmit, onClose }: Props) {
  const editing = Boolean(warehouse);
  const form = useDialogForm<WarehouseFormValues>({
    initial: {
      code: warehouse?.code ?? "",
      name: warehouse?.name ?? "",
      areaId: warehouse?.areaId ?? "",
      addressLine: warehouse?.addressLine ?? "",
      latitude: warehouse ? String(warehouse.latitude) : "",
      longitude: warehouse ? String(warehouse.longitude) : "",
      isActive: warehouse?.isActive ?? true,
      reason: "",
    },
    validate: (v) => ({
      ...(!editing && !CODE_PATTERN.test(v.code) ? { code: "أحرف إنكليزية كبيرة وأرقام و - أو _ (حرفان على الأقل)." } : {}),
      ...(!v.name.trim() ? { name: "اسم المستودع مطلوب." } : {}),
      ...(!v.areaId ? { areaId: "اختر الحي." } : {}),
      ...(!v.addressLine.trim() ? { addressLine: "العنوان مطلوب." } : {}),
      ...(outside(v.latitude, 90) ? { latitude: "رقم بين -90 و 90." } : {}),
      ...(outside(v.longitude, 180) ? { longitude: "رقم بين -180 و 180." } : {}),
      ...(editing && !v.reason.trim() ? { reason: "اذكر سبب التعديل." } : {}),
    }),
    onSubmit,
    onClose,
  });
  const { values, set, errors, loading } = form;

  return (
    <FormDialog
      title={editing ? "تعديل المستودع" : "إنشاء مستودع"}
      description={editing ? "رمز المستودع ثابت ولا يمكن تغييره." : "أدخل بيانات المستودع وموقعه."}
      submitLabel={editing ? "حفظ التعديلات" : "إنشاء المستودع"}
      loading={loading}
      formError={form.formError}
      onSubmit={form.handleSubmit}
      onClose={onClose}
    >
      <TextField label="رمز المستودع" dir="ltr" placeholder="WH-DM-03" value={values.code} maxLength={CODE_MAX_LENGTH}
        disabled={loading || editing} error={errors.code} onChange={(v) => set("code")(v.toUpperCase())} />
      <TextField label="اسم المستودع" value={values.name} maxLength={NAME_MAX_LENGTH}
        disabled={loading} error={errors.name} onChange={set("name")} />
      <div className="space-y-2">
        <Label htmlFor="warehouse-area">الحي</Label>
        <SelectField id="warehouse-area" value={values.areaId} onChange={set("areaId")} loading={areasLoading || loading}
          placeholder="اختر الحي" invalid={Boolean(errors.areaId)}
          options={areas.map((a) => ({ value: a.id, label: a.name }))} />
        {errors.areaId && <p className="text-xs text-destructive">{errors.areaId}</p>}
      </div>
      <TextField label="العنوان التفصيلي" value={values.addressLine} maxLength={ADDRESS_MAX_LENGTH}
        disabled={loading} error={errors.addressLine} onChange={set("addressLine")} />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="خط العرض" dir="ltr" inputMode="decimal" placeholder="33.5138" value={values.latitude}
          disabled={loading} error={errors.latitude} onChange={set("latitude")} />
        <TextField label="خط الطول" dir="ltr" inputMode="decimal" placeholder="36.2765" value={values.longitude}
          disabled={loading} error={errors.longitude} onChange={set("longitude")} />
      </div>
      {!editing && (
        <CheckboxCard checked={values.isActive} onChange={set("isActive")} disabled={loading}
          title="مستودع مفعّل" description="المستودع المعطّل لا يُستخدم في الحجوزات الجديدة." />
      )}
      {editing && (
        <TextField label="سبب التعديل" value={values.reason} maxLength={REASON_MAX_LENGTH}
          disabled={loading} error={errors.reason} onChange={set("reason")} />
      )}
    </FormDialog>
  );
}
