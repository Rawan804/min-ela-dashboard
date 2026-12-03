import { REASON_MAX_LENGTH } from "../constants";
import { useDialogForm } from "../hooks/useDialogForm";
import type { Warehouse } from "../types";
import { FormDialog } from "./FormDialog";
import { TextField } from "./TextField";

type Props = {
  warehouse: Warehouse;
  onConfirm: (isActive: boolean, reason: string) => Promise<void>;
  onClose: () => void;
};

export function WarehouseStatusDialog({ warehouse, onConfirm, onClose }: Props) {
  const activate = !warehouse.isActive;
  const form = useDialogForm({
    initial: { reason: "" },
    validate: (v) => (v.reason.trim() ? {} : { reason: "اذكر السبب." }),
    onSubmit: (v) => onConfirm(activate, v.reason.trim()),
    onClose,
  });

  return (
    <FormDialog
      title={activate ? "تفعيل المستودع" : "تعطيل المستودع"}
      description={`«${warehouse.name}»`}
      submitLabel="تأكيد"
      destructive={!activate}
      loading={form.loading}
      formError={form.formError}
      onSubmit={form.handleSubmit}
      onClose={onClose}
    >
      <TextField label="السبب" value={form.values.reason} maxLength={REASON_MAX_LENGTH}
        disabled={form.loading} error={form.errors.reason} onChange={form.set("reason")} />
    </FormDialog>
  );
}
