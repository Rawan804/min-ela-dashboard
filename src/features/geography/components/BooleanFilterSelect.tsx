import { SelectField } from "./SelectField";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  trueLabel: string;
  falseLabel: string;
  "aria-label"?: string;
};

/** Filter for a boolean query param: "true" | "false" | "" (all). */
export function BooleanFilterSelect({ trueLabel, falseLabel, ...props }: Props) {
  return (
    <SelectField
      {...props}
      options={[
        { value: "true", label: trueLabel },
        { value: "false", label: falseLabel },
      ]}
    />
  );
}
