import { Badge } from "@/shared/components/Badge";
import { staffStatusLabels } from "../constants";
import type { StaffStatus } from "../types";

const statusClassNames: Record<StaffStatus, string> = {
  ACTIVE: "bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-400",
  SUSPENDED: "bg-amber-500/15 text-amber-700 hover:bg-amber-500/15 dark:text-amber-400",
  DEACTIVATED: "bg-muted text-muted-foreground hover:bg-muted",
};

const dotClassNames: Record<StaffStatus, string> = {
  ACTIVE: "bg-emerald-500",
  SUSPENDED: "bg-amber-500",
  DEACTIVATED: "bg-muted-foreground/60",
};

export function StaffStatusBadge({ status }: { status: StaffStatus }) {
  return (
    <Badge variant="secondary" className={`gap-1.5 ${statusClassNames[status]}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${dotClassNames[status]}`} />
      {staffStatusLabels[status] ?? status}
    </Badge>
  );
}
