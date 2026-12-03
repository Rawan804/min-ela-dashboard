import { MapPin, Pencil, Power, PowerOff } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";
import { BOX_STATUSES } from "../constants";
import { useWarehouseStock } from "../hooks/useInventory";
import type { Warehouse } from "../types";
import { ListError } from "./ListStates";
import { ScrollFade } from "./ScrollFade";
import { ActiveBadge } from "./StateBadge";

type Props = {
  warehouse: Warehouse;
  areaName: string;
  onEdit: () => void;
  onToggle: () => void;
  onClose: () => void;
};

const format = (n: number) => n.toLocaleString("ar-u-nu-latn");

function BoxSummary({ warehouseId }: { warehouseId: string }) {
  const stock = useWarehouseStock(warehouseId);
  if (stock.isLoading) return <Skeleton className="h-40 w-full" />;
  if (stock.isError) return <ListError error={stock.error} onRetry={() => void stock.refetch()} />;

  const counts = stock.data?.countsByStatus ?? {};
  const total = BOX_STATUSES.reduce((sum, s) => sum + (counts[s.value] ?? 0), 0);

  return (
    <section aria-label="ملخص الصناديق" className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-semibold">الصناديق حسب الحالة</h3>
        <p className="text-sm text-muted-foreground">
          الإجمالي <span className="text-2xl font-bold text-foreground tabular-nums">{format(total)}</span>
        </p>
      </div>
      {total === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          لا توجد صناديق في هذا المستودع.
        </p>
      ) : (
        <>
          <div aria-hidden="true" className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted">
            {BOX_STATUSES.filter((s) => counts[s.value]).map((s) => (
              <span key={s.value} className={s.color} style={{ flexGrow: counts[s.value] }} />
            ))}
          </div>
          <dl className="grid grid-cols-2 gap-2">
            {BOX_STATUSES.map((s) => (
              <div key={s.value}
                className={`flex items-center justify-between rounded-lg border border-border/70 px-3 py-2 ${counts[s.value] ? "" : "opacity-50"}`}>
                <dt className="flex items-center gap-2 text-xs">
                  <span className={`size-2 rounded-full ${s.color}`} />
                  {s.label}
                </dt>
                <dd className="text-sm font-bold tabular-nums">{format(counts[s.value] ?? 0)}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}

export function WarehouseDetailsDialog({ warehouse, areaName, onEdit, onToggle, onClose }: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir="rtl" className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{warehouse.name}</DialogTitle>
          <DialogDescription>
            <span dir="ltr">{warehouse.code}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 rounded-lg bg-muted/40 p-3 text-sm">
          <div className="flex items-start justify-between gap-3">
            <p className="flex items-start gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              {areaName}، {warehouse.addressLine}
            </p>
            <ActiveBadge active={warehouse.isActive} />
          </div>
          <a
            className="inline-block text-xs text-primary underline-offset-4 hover:underline"
            href={`https://www.google.com/maps?q=${warehouse.latitude},${warehouse.longitude}`}
            target="_blank"
            rel="noreferrer"
          >
            عرض الموقع على الخريطة
          </a>
        </div>

        <BoxSummary warehouseId={warehouse.id} />

        <DialogFooter>
          <Button variant="outline" onClick={onToggle}>
            {warehouse.isActive ? <PowerOff /> : <Power />}
            {warehouse.isActive ? "تعطيل" : "تفعيل"}
          </Button>
          <Button onClick={onEdit}>
            <Pencil />
            تعديل
          </Button>
        </DialogFooter>
        <ScrollFade />
      </DialogContent>
    </Dialog>
  );
}
