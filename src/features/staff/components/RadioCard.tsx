import type { ReactNode } from "react";

type Props = {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  disabled?: boolean;
  title: ReactNode;
  description?: ReactNode;
  /** Small line under the description (e.g. a requirement). */
  meta?: ReactNode;
};

/**
 * A selectable card with a custom radio mark. The native radio is hidden but stays
 * focusable, so the keyboard and screen readers work. The mark uses theme tokens, so it is
 * visible in both light and dark mode (the native `accent-primary` radio was not).
 */
export function RadioCard({
  name,
  value,
  checked,
  onChange,
  disabled,
  title,
  description,
  meta,
}: Props) {
  return (
    <label
      className={`relative flex items-start gap-3 rounded-lg border p-3 transition-colors focus-within:ring-2 focus-within:ring-ring/60 ${
        checked ? "border-primary bg-primary/5" : "border-border/70"
      } ${
        disabled
          ? "cursor-not-allowed opacity-60"
          : `cursor-pointer ${checked ? "" : "hover:bg-muted/50"}`
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onChange(value)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border transition-colors ${
          checked ? "border-primary bg-primary" : "border-muted-foreground/60 bg-transparent"
        }`}
      >
        <span
          className={`size-1.5 rounded-full bg-primary-foreground transition-transform ${
            checked ? "scale-100" : "scale-0"
          }`}
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        {description && (
          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
            {description}
          </span>
        )}
        {meta && <span className="mt-1.5 block text-xs text-muted-foreground">{meta}</span>}
      </span>
    </label>
  );
}
