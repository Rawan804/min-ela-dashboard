import type { RoleRef } from "../types";
import { SelectField } from "./SelectField";

type Props = {
  id?: string;
  /** The role id as a string ("" = nothing selected). */
  value: string;
  onChange: (value: string) => void;
  roles: RoleRef[];
  loading?: boolean;
  placeholder: string;
  invalid?: boolean;
  "aria-label"?: string;
  className?: string;
};

export function RoleSelect({ roles, ...props }: Props) {
  return (
    <SelectField
      {...props}
      options={roles.map((role) => ({ value: String(role.id), label: role.name }))}
    />
  );
}
