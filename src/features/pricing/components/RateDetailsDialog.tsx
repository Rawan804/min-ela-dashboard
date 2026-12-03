import { Ban, RefreshCw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import { Button } from "@/shared/components/Button";
import { RATE_TYPES } from "../constants";
import { formatDate, isCurrent } from "../format";
import type { PricingRefs, Rate } from "../types";
import { Amount } from "./Amount";
import { CurrentBadge } from "./CurrentBadge";
import { describeScope } from "./describeScope";
import { ScrollFade } from "./ScrollFade";

type Props = { rate: Rate; refs?: PricingRefs; onReplace: () => void; onRetire: () => void; onClose: () => void };

export function RateDetailsDialog({ rate, refs, onReplace, onRetire, onClose }: Props) {
  const scope = describeScope(rate, refs);
  const current = isCurrent(rate);
  const rows = [
    ["تنطبق على", scope.target],
    ["منطقة التوصيل", scope.zone],
    ["المكوّن", scope.component ?? "—"],
    ["سارية من", formatDate(rate.effectiveFrom)],
    ["انتهت في", formatDate(rate.effectiveTo)],
  ];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir="rtl" className="max-h-[92svh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{RATE_TYPES[rate.rateType] ?? rate.rateType}</DialogTitle>
          <DialogDescription>تفاصيل التعرفة</DialogDescription>
        </DialogHeader>
        <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/40 p-4">
          <Amount rate={rate} large />
          <CurrentBadge current={current} />
        </div>
        <dl className="divide-y divide-border/70 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 py-2">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        {current ? (
          <DialogFooter>
            <Button variant="outline" onClick={onRetire}>
              <Ban />
              إنهاء
            </Button>
            <Button onClick={onReplace}>
              <RefreshCw />
              استبدال السعر
            </Button>
          </DialogFooter>
        ) : (
          <p className="text-xs text-muted-foreground">تعرفة من السجل، للقراءة فقط.</p>
        )}
        <ScrollFade />
      </DialogContent>
    </Dialog>
  );
}
