import { Skeleton } from "@/shared/components/Skeleton";
import { roleMeta, roleRequiresWarehouse } from "../constants";
import type { Role } from "../types";
import { RadioCard } from "./RadioCard";

type Props = {
  /** Radio group name (unique per dialog). */
  name: string;
  roles: Role[];
  /** The role id as a string ("" = nothing selected). */
  value: string;
  onChange: (value: string) => void;
  loading?: boolean;
  invalid?: boolean;
  /** Shown but not selectable ("الدور الحالي"). */
  currentRoleId?: number;
  disabled?: boolean;
};

/** The roles are few and fixed, so they are shown as cards with their meaning, not in a dropdown. */
export function RoleChoice({
  name,
  roles,
  value,
  onChange,
  loading,
  invalid,
  currentRoleId,
  disabled,
}: Props) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-[68px] w-full" />
        ))}
      </div>
    );
  }

  return (
    <fieldset
      disabled={disabled}
      aria-invalid={invalid || undefined}
      className={`space-y-2 rounded-xl ${invalid ? "ring-1 ring-destructive/60 ring-offset-4 ring-offset-background" : ""}`}
    >
      <legend className="sr-only">الدور</legend>
      {roles.map((role) => {
        const isCurrent = role.id === currentRoleId;
        return (
          <RadioCard
            key={role.id}
            name={name}
            value={String(role.id)}
            checked={value === String(role.id)}
            onChange={onChange}
            disabled={disabled || isCurrent}
            title={
              <span className="flex flex-wrap items-center gap-2">
                {role.name}
                {isCurrent && (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    الدور الحالي
                  </span>
                )}
              </span>
            }
            description={roleMeta[role.code].description}
            meta={roleRequiresWarehouse(role.code) ? "يتطلب تحديد مستودع" : "المستودع اختياري"}
          />
        );
      })}
    </fieldset>
  );
}
