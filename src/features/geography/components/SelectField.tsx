export type SelectOption = { value: string; label: string };

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  loading?: boolean;
  /** Label of the empty option, e.g. "كل الحالات" (filter) or "اختر الدور" (form). */
  placeholder: string;
  invalid?: boolean;
  "aria-label"?: string;
  className?: string;
};

/** Native select with the same look as the inputs (used by the role, status and warehouse selects). */
export function SelectField({
  id,
  value,
  onChange,
  options,
  loading,
  placeholder,
  invalid,
  className = "",
  ...rest
}: Props) {
  return (
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={loading}
      aria-invalid={invalid || undefined}
      aria-label={rest["aria-label"]}
      className={`h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive ${className}`}
    >
      <option value="">{loading ? "جارٍ التحميل..." : placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
