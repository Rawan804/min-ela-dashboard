import { useId, type ComponentProps } from "react";
import { Input } from "@/shared/components/Input";
import { Label } from "@/shared/components/Label";

type Props = Omit<ComponentProps<typeof Input>, "onChange" | "id"> & {
  label: string;
  error?: string;
  onChange: (value: string) => void;
};

export function TextField({ label, error, onChange, ...props }: Props) {
  const id = useId();
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        {...props}
        id={id}
        aria-invalid={Boolean(error) || undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
