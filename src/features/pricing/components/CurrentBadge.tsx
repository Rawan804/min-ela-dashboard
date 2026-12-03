import { Badge } from "@/shared/components/Badge";

export const CurrentBadge = ({ current }: { current: boolean }) => (
  <Badge
    variant={current ? "default" : "secondary"}
    className={current ? "bg-emerald-600 text-white hover:bg-emerald-600" : ""}
  >
    {current ? "سارية" : "منتهية"}
  </Badge>
);
