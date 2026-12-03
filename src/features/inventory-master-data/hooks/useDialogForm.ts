import { useRef, useState, type FormEvent } from "react";
import {
  InventoryFieldError,
  InventoryNotFoundError,
  InventoryRuleError,
  type InventoryField,
} from "../errors";

type FieldErrors = Partial<Record<InventoryField, string>>;

/**
 * Shared form logic of the dialogs. The idempotency key stays the same while the same
 * data is re-sent and changes on any edit.
 */
export function useDialogForm<V extends Record<string, string | boolean>>(options: {
  initial: V;
  validate: (values: V) => FieldErrors;
  onSubmit: (values: V, idempotencyKey: string) => Promise<void>;
  onClose: () => void;
}) {
  const [values, setValues] = useState(options.initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const idempotencyKey = useRef(crypto.randomUUID());

  const set = <K extends keyof V>(field: K) => (value: V[K]) => {
    idempotencyKey.current = crypto.randomUUID();
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const found = options.validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setFormError(null);
    setLoading(true);
    try {
      await options.onSubmit(values, idempotencyKey.current);
      options.onClose();
    } catch (error) {
      if (error instanceof InventoryFieldError) setErrors(error.fields);
      else if (error instanceof InventoryRuleError || error instanceof InventoryNotFoundError) {
        setFormError(error.message);
      }
      setLoading(false);
    }
  };

  return { values, set, errors, formError, loading, handleSubmit };
}
