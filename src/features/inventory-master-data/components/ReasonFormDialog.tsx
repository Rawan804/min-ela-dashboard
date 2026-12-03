import { CODE_MAX_LENGTH, CODE_PATTERN, NAME_MAX_LENGTH, REASON_TYPE_LABELS } from "../constants";
import { useDialogForm } from "../hooks/useDialogForm";
import type { DamageReason, ReasonType } from "../types";
import { CheckboxCard } from "./CheckboxCard";
import { FormDialog } from "./FormDialog";
import { TextField } from "./TextField";

export type ReasonFormValues = { code: string; name: string; type: string; isActive: boolean };

type Props = {
  /** Omit to add. */
  reason?: DamageReason;
  onSubmit: (values: ReasonFormValues, idempotencyKey: string) => Promise<void>;
  onClose: () => void;
};

export function ReasonFormDialog({ reason, onSubmit, onClose }: Props) {
  const editing = Boolean(reason);
  const form = useDialogForm<ReasonFormValues>({
    initial: {
      code: reason?.code ?? "",
      name: reason?.name ?? "",
      type: reason?.type ?? "",
      isActive: reason?.isActive ?? true,
    },
    validate: (v) => ({
      ...(!v.type ? { type: "حدّد النوع." } : {}),
      ...(!v.name.trim() ? { name: "اسم السبب مطلوب." } : {}),
      ...(!editing && !CODE_PATTERN.test(v.code) ? { code: "أحرف إنكليزية كبيرة وأرقام و _ أو - (حرفان على الأقل)." } : {}),
    }),
    onSubmit,
    onClose,
  });
  const { values, set, errors, loading } = form;

  return (
    <FormDialog
      title={editing ? "تعديل السبب" : "إضافة سبب"}
      description={editing ? "النوع والرمز ثابتان حتى تبقى الفحوص السابقة صحيحة." : "يُستخدم السبب عند فحص الصناديق."}
      submitLabel={editing ? "حفظ التعديلات" : "إضافة السبب"}
      loading={loading}
      formError={form.formError}
      onSubmit={form.handleSubmit}
      onClose={onClose}
    >
      <fieldset className="space-y-2" disabled={loading || editing}>
        <legend className="mb-2 text-sm font-medium">النوع</legend>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(REASON_TYPE_LABELS) as ReasonType[]).map((type) => (
            <label key={type}
              className="cursor-pointer rounded-lg border border-border/70 py-2.5 text-center text-sm font-semibold transition-colors has-checked:border-primary has-checked:bg-primary/10 has-disabled:cursor-not-allowed has-disabled:opacity-60 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
              <input type="radio" name="reason-type" value={type} className="sr-only"
                checked={values.type === type} onChange={() => set("type")(type)} />
              {REASON_TYPE_LABELS[type]}
            </label>
          ))}
        </div>
        {errors.type && <p className="text-xs text-destructive">{errors.type}</p>}
      </fieldset>
      <TextField label="اسم السبب" value={values.name} maxLength={NAME_MAX_LENGTH}
        disabled={loading} error={errors.name} onChange={set("name")} />
      <TextField label="الرمز" dir="ltr" placeholder="BROKEN_LID" value={values.code} maxLength={CODE_MAX_LENGTH}
        disabled={loading || editing} error={errors.code} onChange={(v) => set("code")(v.toUpperCase())} />
      <CheckboxCard checked={values.isActive} onChange={set("isActive")} disabled={loading}
        title="سبب مفعّل" description="السبب المعطّل لا يظهر للاختيار في الفحوص الجديدة." />
    </FormDialog>
  );
}
