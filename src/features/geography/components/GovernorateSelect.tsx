import type { Governorate } from "../types";
import { SelectField } from "./SelectField";

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  governorates: Governorate[];
  loading?: boolean;
  /** Label of the empty option, e.g. "كل المحافظات" (filter) or "اختر المحافظة" (form). */
  placeholder: string;
  invalid?: boolean;
  "aria-label"?: string;
};

export function GovernorateSelect({ governorates, ...props }: Props) {
  return (
    <SelectField
      {...props}
      options={governorates.map((item) => ({
        value: String(item.id),
        label: item.isActive ? item.name : `${item.name} (معطّلة)`,
      }))}
    />
  );
}
