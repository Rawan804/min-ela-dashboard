import type { UserRole } from "../constants";

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  roles: UserRole[];
  loading?: boolean;
  /** Label of the empty option, e.g. "كل الأدوار" (filter) or "اختر الدور" (form). */
  placeholder: string;
  invalid?: boolean;
  "aria-label"?: string;
  className?: string;
};

export function RoleSelect({
  id,
  value,
  onChange,
  roles,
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
      {roles.map((role) => (
        <option key={role.id} value={role.id}>
          {role.displayName ?? role.name}
        </option>
      ))}
    </select>
  );
}
