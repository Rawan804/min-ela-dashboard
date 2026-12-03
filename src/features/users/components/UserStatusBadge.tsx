import { StatusBadge } from "@/shared/components/StatusBadge";
import { userStatusLabels, type UserStatus } from "../constants";

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <StatusBadge
      label={userStatusLabels[status] ?? status}
      tone={status === "ACTIVE" ? "success" : "muted"}
    />
  );
}
