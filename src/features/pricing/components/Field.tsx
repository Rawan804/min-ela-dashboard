import type { ReactNode } from "react";
import { Label } from "@/shared/components/Label";
import { SelectField, type SelectOption } from "./SelectField";

type Props = {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder: string;
  loading?: boolean;
  error?: string;
};

export function LabeledSelect({ id, label, error, ...props }: Props) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <SelectField {...props} id={id} invalid={Boolean(error)} />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
