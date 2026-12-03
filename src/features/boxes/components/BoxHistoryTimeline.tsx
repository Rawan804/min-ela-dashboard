import { ArrowLeft } from "lucide-react";
import type { BoxStatusHistory } from "@/shared/types";
import { BoxStatusBadge } from "./BoxStatusBadge";
import { dateTimeFormatter } from "../constants";

export function BoxHistoryTimeline({ items }: { items: BoxStatusHistory[] }) {
  const sorted = [...items].sort(
    (a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime(),
  );

  return (
    <ol className="relative space-y-5 border-s border-border/70 ps-6">
      {sorted.map((item, index) => (
        <li
          key={item.id}
          className="relative motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:fill-mode-both"
          style={{ animationDelay: `${index * 35}ms` }}
        >
          <span className="absolute -start-[1.9rem] top-1.5 size-3 rounded-full border-2 border-background bg-primary" />
          <div className="flex flex-wrap items-center gap-2">
            {item.oldStatus ? <BoxStatusBadge status={item.oldStatus} /> : (
              <span className="text-xs text-muted-foreground">إنشاء</span>
            )}
            <ArrowLeft className="size-4 text-muted-foreground" aria-hidden="true" />
            <BoxStatusBadge status={item.newStatus} />
          </div>
          {item.reason && <p className="mt-2 text-sm leading-relaxed">{item.reason}</p>}
          <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
            {item.createdAt && (
              <div className="flex gap-1">
                <dt>الوقت:</dt>
                <dd>{dateTimeFormatter.format(new Date(item.createdAt))}</dd>
              </div>
            )}
            {item.changedBy && (
              <div className="flex gap-1">
                <dt>بواسطة:</dt>
                <dd dir="ltr" className="font-mono">{item.changedBy.slice(0, 8)}</dd>
              </div>
            )}
            {item.bookingId && (
              <div className="flex gap-1">
                <dt>الحجز:</dt>
                <dd dir="ltr" className="font-mono">{item.bookingId.slice(0, 8)}</dd>
              </div>
            )}
          </dl>
        </li>
      ))}
    </ol>
  );
}
