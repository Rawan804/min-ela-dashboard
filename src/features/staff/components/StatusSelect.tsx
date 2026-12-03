import { STAFF_STATUSES, staffStatusLabels } from "../constants";
import { SelectField } from "./SelectField";

type Props = {
  value: string;
  onChange: (value: string) => void;
  "aria-label"?: string;
};

export function StatusSelect({ value, onChange, ...rest }: Props) {
  return (
    <SelectField
      value={value}
      onChange={onChange}
      placeholder="كل الحالات"
      aria-label={rest["aria-label"]}
      options={STAFF_STATUSES.map((status) => ({
        value: status,
        label: staffStatusLabels[status],
      }))}
    />
  );
}
