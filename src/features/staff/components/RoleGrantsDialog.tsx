import { useMemo } from "react";
import { Lock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import { Badge } from "@/shared/components/Badge";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";
import { toApiError } from "@/shared/api";
import { formatNumber, groupByModule, permissionScopeLabels } from "../constants";
import { usePermissionNames, useRoleGrants } from "../hooks/useStaff";
import type { Role } from "../types";
import { ScrollFade } from "./ScrollFade";

type Props = {
  role: Pick<Role, "id" | "name">;
  onClose: () => void;
};

/** Read only: the grants are managed by the seed, never edited from the UI (spec ADM-047). */
export function RoleGrantsDialog({ role, onClose }: Props) {
  const grants = useRoleGrants(role.id);
  const nameOf = usePermissionNames();
  const groups = useMemo(
    () =>
      groupByModule(
        grants.data ?? [],
        (item) => item.permissionCode,
        (item) => nameOf(item.permissionCode),
      ),
    [grants.data, nameOf],
  );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir="rtl" className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>صلاحيات دور «{role.name}»</DialogTitle>
          <DialogDescription>
            كل صلاحية مرتبطة بنطاق يحدد على أي سجلات تنطبق.
          </DialogDescription>
        </DialogHeader>

        <p className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
          <Lock aria-hidden="true" className="size-3.5 shrink-0" />
          للعرض والتدقيق فقط. تُدار المنح من النظام ولا تُعدَّل من هذه الشاشة.
        </p>

        {grants.isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-12 w-full" />
            ))}
          </div>
        ) : grants.isError ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-8 text-center">
            <p className="font-semibold text-destructive">{toApiError(grants.error).message}</p>
            <Button variant="outline" onClick={() => void grants.refetch()}>
              إعادة المحاولة
            </Button>
          </div>
        ) : groups.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            لا توجد صلاحيات مسجّلة لهذا الدور بعد.
          </p>
        ) : (
          <ScrollFade maxHeightClassName="max-h-[52svh]">
            <div className="space-y-5">
              {groups.map((group) => (
                <section key={group.key} aria-label={group.label} className="space-y-2">
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    {group.label}
                    <span className="text-xs font-normal text-muted-foreground tabular-nums">
                      {formatNumber(group.items.length)}
                    </span>
                  </h3>
                  <ul className="divide-y divide-border/70 rounded-xl border border-border/70">
                    {group.items.map((grant) => (
                      <li
                        key={grant.permissionCode}
                        className="flex items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm">{nameOf(grant.permissionCode)}</p>
                          <p
                            dir="ltr"
                            className="mt-0.5 truncate text-end text-xs text-muted-foreground"
                          >
                            {grant.permissionCode}
                          </p>
                        </div>
                        <Badge variant="outline" className="shrink-0">
                          {permissionScopeLabels[grant.scope] ?? grant.scope}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </ScrollFade>
        )}
      </DialogContent>
    </Dialog>
  );
}
