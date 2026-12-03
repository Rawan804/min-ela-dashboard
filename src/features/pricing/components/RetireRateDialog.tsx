import { REASON_MAX_LENGTH } from "../constants";
import { useDialogForm } from "../hooks/useDialogForm";
import { FormDialog } from "./FormDialog";
import { TextField } from "./TextField";

type Props = {
  onConfirm: (reason: string, idempotencyKey: string) => Promise<void>;
  onClose: () => void;
};

export function RetireRateDialog({ onConfirm, onClose }: Props) {
  const form = useDialogForm({
    initial: { reason: "" },
    validate: (v) => (v.reason.trim() ? {} : { reason: "اذكر السبب." }),
    onSubmit: (v, key) => onConfirm(v.reason.trim(), key),
    onClose,
  });

  return (
    <FormDialog
      title="إنهاء التعرفة"
      description="لا تُحذف التعرفة، وتبقى في السجل."
      submitLabel="إنهاء التعرفة"
      destructive
      loading={form.loading}
      formError={form.formError}
      onSubmit={form.handleSubmit}
      onClose={onClose}
    >
      <p className="rounded-lg bg-amber-500/10 p-3 text-sm leading-relaxed text-amber-700 dark:text-amber-400">
        بعد الإنهاء يعتمد التسعير على تعرفة أعم إن وُجدت. إن لم توجد فلن يُحسب السعر تلقائياً.
      </p>
      <TextField label="السبب" value={form.values.reason} maxLength={REASON_MAX_LENGTH} disabled={form.loading}
        error={form.errors.reason} onChange={form.set("reason")} />
    </FormDialog>
  );
}
