import { Badge } from "@/shared/components/Badge";
import { userStatusLabels, type UserStatus } from "../constants";

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <Badge
      variant={status === "ACTIVE" ? "default" : "secondary"}
      className={status === "ACTIVE" ? "bg-emerald-600 text-white hover:bg-emerald-600" : ""}
    >
      {userStatusLabels[status] ?? status}
    </Badge>
  );
}
