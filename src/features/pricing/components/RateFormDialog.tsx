import {
  AMOUNT_PATTERN,
  CURRENCIES,
  PRICING_UNIT_LABELS,
  RATE_TYPES,
  REASON_MAX_LENGTH,
} from "../constants";
import { formatDecimal } from "../format";
import { useDialogForm } from "../hooks/useDialogForm";
import type { PricingRefs, PricingUnit, Rate, RateInput } from "../types";
import { describeScope } from "./describeScope";
import { LabeledSelect } from "./Field";
import { FormDialog } from "./FormDialog";
import { TextField } from "./TextField";

type Values = {
  rateType: string;
  target: string; // "general" | "service" | "package"
  serviceId: string;
  packageId: string;
  deliveryZoneId: string;
  componentId: string;
  amount: string;
  currencyCode: string;
  pricingUnit: string;
  reason: string;
};

type Props = {
  /** Pass a rate to replace it: its scope and currency stay fixed. */
  replacing?: Rate;
  refs?: PricingRefs;
  onSubmit: (input: RateInput, idempotencyKey: string) => Promise<void>;
  onClose: () => void;
};

const options = (map: Record<string, string>) =>
  Object.entries(map).map(([value, label]) => ({ value, label }));
const refOptions = (rows: { id: number; name: string }[] = []) =>
  rows.map((row) => ({ value: String(row.id), label: row.name }));
const idOrNull = (value: string) => (value ? Number(value) : null);

const TARGETS = [
  { value: "general", label: "عام" },
  { value: "service", label: "خدمة" },
  { value: "package", label: "باقة" },
];

export function RateFormDialog({ replacing, refs, onSubmit, onClose }: Props) {
  const form = useDialogForm<Values>({
    initial: {
      rateType: replacing?.rateType ?? "",
      target: replacing?.packageId ? "package" : replacing?.serviceId ? "service" : "general",
      serviceId: String(replacing?.serviceId ?? ""),
      packageId: String(replacing?.packageId ?? ""),
      deliveryZoneId: String(replacing?.deliveryZoneId ?? ""),
      componentId: String(replacing?.componentId ?? ""),
      amount: "",
      currencyCode: replacing?.currencyCode ?? "",
      pricingUnit: replacing?.pricingUnit ?? "",
      reason: "",
    },
    validate: (v) => ({
      ...(!v.rateType ? { rateType: "اختر نوع التعرفة." } : {}),
      ...(v.target === "service" && !v.serviceId ? { serviceId: "اختر الخدمة." } : {}),
      ...(v.target === "package" && !v.packageId ? { packageId: "اختر الباقة." } : {}),
      ...(!AMOUNT_PATTERN.test(v.amount) ? { amount: "رقم غير سالب، بأربع منازل عشرية كحد أقصى." } : {}),
      ...(!v.currencyCode ? { currencyCode: "اختر العملة." } : {}),
      ...(!v.pricingUnit ? { pricingUnit: "اختر وحدة التسعير." } : {}),
      ...(!v.reason.trim() ? { reason: "اذكر السبب." } : {}),
    }),
    onSubmit: (v, key) =>
      onSubmit(
        {
          rateType: v.rateType,
          componentId: idOrNull(v.componentId),
          serviceId: v.target === "service" ? idOrNull(v.serviceId) : null,
          packageId: v.target === "package" ? idOrNull(v.packageId) : null,
          deliveryZoneId: idOrNull(v.deliveryZoneId),
          amount: v.amount,
          currencyCode: v.currencyCode,
          pricingUnit: v.pricingUnit as PricingUnit,
          reason: v.reason.trim(),
        },
        key,
      ),
    onClose,
  });
  const { values, set, errors, loading } = form;
  const scope = replacing && describeScope(replacing, refs);

  return (
    <FormDialog
      title={replacing ? "استبدال التعرفة" : "إضافة تعرفة"}
      description={
        replacing
          ? "تُغلق التعرفة الحالية وتبدأ الجديدة فوراً. الاتفاقات القائمة لا تتغيّر."
          : "تسري فوراً على التسعير الجديد."
      }
      submitLabel={replacing ? "استبدال" : "إضافة التعرفة"}
      loading={loading}
      formError={form.formError}
      onSubmit={form.handleSubmit}
      onClose={onClose}
    >
      {replacing && scope ? (
        <div className="space-y-1 rounded-lg bg-muted/40 p-3 text-sm">
          <p className="font-semibold">{RATE_TYPES[replacing.rateType] ?? replacing.rateType}</p>
          <p className="text-xs text-muted-foreground">
            {[scope.target, scope.zone, scope.component].filter(Boolean).join(" · ")}
          </p>
          <p>
            السعر الحالي: <b className="tabular-nums">{formatDecimal(replacing.amount)}</b> {replacing.currencyCode}
          </p>
        </div>
      ) : (
        <>
          <LabeledSelect id="rate-type" label="نوع التعرفة" value={values.rateType} onChange={set("rateType")}
            options={options(RATE_TYPES)} placeholder="اختر النوع" error={errors.rateType} />
          <fieldset>
            <legend className="mb-2 text-sm font-medium">تنطبق على</legend>
            <div className="grid grid-cols-3 gap-2">
              {TARGETS.map((target) => (
                <label key={target.value}
                  className="cursor-pointer rounded-lg border border-border/70 py-2 text-center text-sm font-semibold has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
                  <input type="radio" name="rate-target" className="sr-only" checked={values.target === target.value}
                    onChange={() => set("target")(target.value)} />
                  {target.label}
                </label>
              ))}
            </div>
          </fieldset>
          {values.target === "service" && (
            <LabeledSelect id="rate-service" label="الخدمة" value={values.serviceId} onChange={set("serviceId")}
              options={refOptions(refs?.services)} placeholder="اختر الخدمة" error={errors.serviceId} />
          )}
          {values.target === "package" && (
            <LabeledSelect id="rate-package" label="الباقة" value={values.packageId} onChange={set("packageId")}
              options={refOptions(refs?.packages)} placeholder="اختر الباقة" error={errors.packageId} />
          )}
          <div className="grid grid-cols-2 gap-3">
            <LabeledSelect id="rate-zone" label="منطقة التوصيل" value={values.deliveryZoneId}
              onChange={set("deliveryZoneId")} options={refOptions(refs?.zones)} placeholder="كل المناطق"
              error={errors.deliveryZoneId} />
            <LabeledSelect id="rate-component" label="المكوّن (اختياري)" value={values.componentId}
              onChange={set("componentId")} options={refOptions(refs?.components)} placeholder="بدون"
              error={errors.componentId} />
          </div>
        </>
      )}

      <div className="grid grid-cols-2 gap-3">
        <TextField label={replacing ? "السعر الجديد" : "السعر"} dir="ltr" inputMode="decimal" value={values.amount}
          disabled={loading} error={errors.amount} onChange={(v) => set("amount")(v.trim())} />
        {!replacing && (
          <LabeledSelect id="rate-currency" label="العملة" value={values.currencyCode} onChange={set("currencyCode")}
            options={options(CURRENCIES)} placeholder="اختر العملة" error={errors.currencyCode} />
        )}
        <LabeledSelect id="rate-unit" label="وحدة التسعير" value={values.pricingUnit} onChange={set("pricingUnit")}
          options={options(PRICING_UNIT_LABELS)} placeholder="اختر الوحدة" error={errors.pricingUnit} />
      </div>
      <TextField label="السبب" value={values.reason} maxLength={REASON_MAX_LENGTH} disabled={loading}
        error={errors.reason} onChange={set("reason")} />
    </FormDialog>
  );
}
