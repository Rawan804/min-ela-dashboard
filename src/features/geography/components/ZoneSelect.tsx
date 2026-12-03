import type { DeliveryZone } from "../types";
import { SelectField } from "./SelectField";

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  zones: DeliveryZone[];
  loading?: boolean;
  /** Label of the empty option, e.g. "كل المناطق" (filter) or "بدون منطقة توصيل" (form). */
  placeholder: string;
  invalid?: boolean;
  "aria-label"?: string;
};

export function ZoneSelect({ zones, ...props }: Props) {
  return (
    <SelectField
      {...props}
      options={zones.map((item) => ({
        value: String(item.id),
        label: item.isServiceable ? item.name : `${item.name} (غير مخدومة)`,
      }))}
    />
  );
}
