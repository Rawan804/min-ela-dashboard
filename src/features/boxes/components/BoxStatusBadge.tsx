import { Badge } from "@/shared/components/Badge";
import { boxStatusClasses, boxStatusLabels, type BoxStatus } from "../constants";

export function BoxStatusBadge({ status }: { status: BoxStatus }) {
  return (
    <Badge variant="outline" className={boxStatusClasses[status]}>
      {boxStatusLabels[status] ?? status}
    </Badge>
  );
}
