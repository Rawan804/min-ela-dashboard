import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { toApiError } from "@/shared/api";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";

export const ListSkeleton = () => (
  <div className="space-y-3 rounded-xl border border-border/70 bg-card/70 p-5">
    {[0, 1, 2, 3].map((row) => (
      <Skeleton key={row} className="h-12 w-full" />
    ))}
  </div>
);

export const ListError = ({ error, onRetry }: { error: unknown; onRetry: () => void }) => (
  <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
    <p className="font-semibold text-destructive">{toApiError(error).message}</p>
    <Button variant="outline" onClick={onRetry}>إعادة المحاولة</Button>
  </div>
);

export const ListEmpty = ({ icon: Icon, text, action }: { icon: LucideIcon; text: string; action: ReactNode }) => (
  <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
    <Icon className="size-8 text-muted-foreground" />
    <p className="text-sm text-muted-foreground">{text}</p>
    {action}
  </div>
);
