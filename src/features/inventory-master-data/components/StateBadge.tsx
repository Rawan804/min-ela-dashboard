import { Badge } from "@/shared/components/Badge";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { REASON_TYPE_LABELS } from "../constants";
import type { ReasonType } from "../types";

export const ActiveBadge = ({ active }: { active: boolean }) => (
  <StatusBadge label={active ? "مفعّل" : "معطّل"} tone={active ? "success" : "muted"} />
);

export const ReasonTypeBadge = ({ type }: { type: ReasonType }) => (
  <Badge
    variant="outline"
    className={
      type === "DAMAGE"
        ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
        : "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-400"
    }
  >
    {REASON_TYPE_LABELS[type]}
  </Badge>
);
