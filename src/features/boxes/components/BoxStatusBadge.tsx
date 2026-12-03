import { StatusBadge, type StatusTone } from "@/shared/components/StatusBadge";
import { boxStatusLabels, type BoxStatus } from "../constants";

const statusTones: Record<BoxStatus, StatusTone> = {
  AVAILABLE: "success",
  ASSIGNED: "info",
  DELIVERED: "info",
  PENDING_INSPECTION: "warning",
  MISSING: "danger",
  DAMAGED: "danger",
  UNDER_MAINTENANCE: "warning",
  RETIRED: "muted",
};

export function BoxStatusBadge({ status }: { status: BoxStatus }) {
  return (
    <StatusBadge label={boxStatusLabels[status] ?? status} tone={statusTones[status]} />
  );
}
