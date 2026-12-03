import { StatusBadge } from "@/shared/components/StatusBadge";
import { staffStatusLabels } from "../constants";
import type { StaffStatus } from "../types";

const statusTones: Record<StaffStatus, "success" | "warning" | "muted"> = {
  ACTIVE: "success",
  SUSPENDED: "warning",
  DEACTIVATED: "muted",
};

export function StaffStatusBadge({ status }: { status: StaffStatus }) {
  return (
    <StatusBadge
      label={staffStatusLabels[status] ?? status}
      tone={statusTones[status]}
    />
  );
}
