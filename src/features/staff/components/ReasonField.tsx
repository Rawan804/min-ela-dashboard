import { Label } from "@/shared/components/Label";
import { REASON_MAX_LENGTH, formatNumber } from "../constants";

type Props = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  rows?: number;
};

/** The reason is required for every command: the server keeps it in the audit log. */
export function ReasonField({ id, value, onChange, error, disabled, rows = 3 }: Props) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>السبب</Label>
      <textarea
        id={id}
        value={value}
        maxLength={REASON_MAX_LENGTH}
        rows={rows}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={`${id}-help`}
        className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive dark:bg-input/30"
      />
      <div id={`${id}-help`} className="flex items-start justify-between gap-3">
        {error ? (
          <p className="text-xs text-destructive">{error}</p>
        ) : (
          <p className="text-xs text-muted-foreground">يُحفظ السبب في سجل التدقيق.</p>
        )}
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {formatNumber(value.length)} / {formatNumber(REASON_MAX_LENGTH)}
        </span>
      </div>
    </div>
  );
}
