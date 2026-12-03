import { CODE_MAX_LENGTH, CODE_PATTERN, NAME_MAX_LENGTH, PERCENT_PATTERN, REASON_MAX_LENGTH } from "../constants";
import { formatDecimal } from "../format";
import { useDialogForm } from "../hooks/useDialogForm";
import type { CreateTaxRateRequest, TaxRate } from "../types";
import { FormDialog } from "./FormDialog";
import { TextField } from "./TextField";

type Props = {
  /** Pass a tax to replace its percentage. */
  replacing?: TaxRate;
  onSubmit: (values: CreateTaxRateRequest, idempotencyKey: string) => Promise<void>;
  onClose: () => void;
};

export function TaxFormDialog({ replacing, onSubmit, onClose }: Props) {
  const form = useDialogForm({
    initial: { code: replacing?.code ?? "", name: replacing?.name ?? "", ratePercent: "", reason: "" },
    validate: (v) => ({
      ...(!replacing && !CODE_PATTERN.test(v.code) ? { code: "أحرف إنكليزية كبيرة وأرقام و _ أو -." } : {}),
      ...(!replacing && !v.name.trim() ? { name: "اسم الضريبة مطلوب." } : {}),
      // An empty value is rejected: zero is never assumed.
      ...(!PERCENT_PATTERN.test(v.ratePercent) ? { ratePercent: "نسبة بين 0 و 100." } : {}),
      ...(!v.reason.trim() ? { reason: "اذكر السبب." } : {}),
    }),
    onSubmit: (v, key) => onSubmit({ ...v, name: v.name.trim(), reason: v.reason.trim() }, key),
    onClose,
  });
  const { values, set, errors, loading } = form;

  return (
    <FormDialog
      title={replacing ? "استبدال معدل الضريبة" : "إضافة ضريبة"}
      description={
        replacing
          ? `«${replacing.name}» — المعدل الحالي ${formatDecimal(replacing.ratePercent)}%`
          : "يسري المعدل فور حفظه."
      }
      submitLabel={replacing ? "استبدال" : "إضافة"}
      loading={loading}
      formError={form.formError}
      onSubmit={form.handleSubmit}
      onClose={onClose}
    >
      {!replacing && (
        <>
          <TextField label="الرمز" dir="ltr" placeholder="VAT" value={values.code} maxLength={CODE_MAX_LENGTH}
            disabled={loading} error={errors.code} onChange={(v) => set("code")(v.toUpperCase())} />
          <TextField label="الاسم" value={values.name} maxLength={NAME_MAX_LENGTH} disabled={loading}
            error={errors.name} onChange={set("name")} />
        </>
      )}
      <TextField label="النسبة %" dir="ltr" inputMode="decimal" value={values.ratePercent} disabled={loading}
        error={errors.ratePercent} onChange={(v) => set("ratePercent")(v.trim())} />
      <TextField label="السبب" value={values.reason} maxLength={REASON_MAX_LENGTH} disabled={loading}
        error={errors.reason} onChange={set("reason")} />
    </FormDialog>
  );
}
