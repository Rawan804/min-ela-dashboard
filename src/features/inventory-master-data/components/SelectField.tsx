import { ChevronDown } from "lucide-react";

export type SelectOption = { value: string; label: string };

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  loading?: boolean;
  placeholder: string;
  invalid?: boolean;
  "aria-label"?: string;
};

/**
 * Native select that stays readable in dark mode: `color-scheme` makes the browser draw
 * a dark popup, and the options get explicit theme colors (Windows ignores inheritance).
 */
export function SelectField({ id, value, onChange, options, loading, placeholder, invalid, ...rest }: Props) {
  return (
    <div className="relative w-full">
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={loading}
        aria-invalid={invalid || undefined}
        aria-label={rest["aria-label"]}
        className="h-9 w-full cursor-pointer appearance-none rounded-md border border-input bg-background pe-9 ps-3 text-sm text-foreground shadow-xs outline-none [color-scheme:light] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive dark:[color-scheme:dark] [&>option]:bg-popover [&>option]:text-popover-foreground"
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
