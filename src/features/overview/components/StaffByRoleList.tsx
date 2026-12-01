import { STAFF_ROLES, type StaffRole } from "../api/overview.types";

/** Arabic display labels for role codes (UI text only). */
export const STAFF_ROLE_LABEL: Record<StaffRole, string> = {
  ADMIN: "مدير النظام",
  INVENTORY: "المخزون",
  OPERATIONS: "العمليات",
  FIELD_TEAM_LEADER: "قائد فريق ميداني",
};

const fmt = (v: number) => v.toLocaleString("ar-u-nu-latn");

/** Active accounts per role as proportional bars (count + bar; no colour-only meaning). */
export function StaffByRoleList({ counts, total }: { counts: Record<StaffRole, number>; total: number }) {
  const max = Math.max(1, ...STAFF_ROLES.map((r) => counts[r]));
  return (
    <ul className="grid gap-4">
      {STAFF_ROLES.map((role) => (
        <li key={role} className="grid gap-1.5">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span>{STAFF_ROLE_LABEL[role]}</span>
            <span className="font-medium tabular-nums">{fmt(counts[role])}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div className="h-full rounded-full bg-[var(--chart-1)]" style={{ width: `${(counts[role] / max) * 100}%` }} />
          </div>
        </li>
      ))}
      <li className="border-t pt-3 text-xs text-muted-foreground">الإجمالي: {fmt(total)} موظف نشط</li>
    </ul>
  );
}
