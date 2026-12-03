import { ChevronDown } from "lucide-react";

export type SelectOption = { value: string; label: string };

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  loading?: boolean;
  /** Label of the empty option, e.g. "كل الحالات" (filter) or "اختر المستودع" (form). */
  placeholder: string;
  invalid?: boolean;
  "aria-label"?: string;
  className?: string;
};

/**
 * Native select with the same look as the inputs (used by the status and warehouse selects).
 *
 * Dark mode: the open list is drawn by the browser, and it used to be light with light text.
 * `color-scheme` makes the browser draw it dark, and the option colours are set from the
 * theme tokens for browsers that ignore `color-scheme` on options.
 */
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
    <div className={`relative ${className}`}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={loading}
        aria-invalid={invalid || undefined}
        aria-label={rest["aria-label"]}
        className={`h-9 w-full cursor-pointer appearance-none rounded-md border border-input bg-background ps-3 pe-9 text-sm shadow-xs outline-none transition-colors [color-scheme:light] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive dark:bg-input/30 dark:[color-scheme:dark] [&>option]:bg-popover [&>option]:text-popover-foreground ${
          value === "" ? "text-muted-foreground" : "text-foreground"
        }`}
      >
        <option value="">{loading ? "جارٍ التحميل..." : placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}
