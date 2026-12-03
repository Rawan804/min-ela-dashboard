import { Badge } from "@/shared/components/Badge";

type Props = { on: boolean; onLabel: string; offLabel: string };

export function StateBadge({ on, onLabel, offLabel }: Props) {
  return (
    <Badge
      variant={on ? "default" : "secondary"}
      className={on ? "bg-emerald-600 text-white hover:bg-emerald-600" : ""}
    >
      {on ? onLabel : offLabel}
    </Badge>
  );
}

export const ActiveBadge = ({ active }: { active: boolean }) => (
  <StateBadge on={active} onLabel="مفعّلة" offLabel="معطّلة" />
);

export const ServiceableBadge = ({ serviceable }: { serviceable: boolean }) => (
  <StateBadge on={serviceable} onLabel="قابلة للخدمة" offLabel="غير مخدومة" />
);

/**
 * `isCovered` is computed by the backend: read-only indicator.
 * `null` means the server did not send it (it is not listed in the API spec).
 */
export const CoveredBadge = ({ covered }: { covered: boolean | null }) =>
  covered === null ? (
    <span className="text-sm text-muted-foreground">—</span>
  ) : (
    <StateBadge on={covered} onLabel="مغطّى" offLabel="غير مغطّى" />
  );
