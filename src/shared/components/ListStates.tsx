import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";

/** شبكة البطاقات الموحّدة: نفس الأعمدة بكل الصفحات، والصفوف بنفس الارتفاع. */
export const CARD_GRID_CLASS = "grid auto-rows-fr gap-4 sm:grid-cols-2 xl:grid-cols-3";

export function LoadingGrid({ count = 6 }: { count?: number }) {
  return (
    <div className={CARD_GRID_CLASS} role="status" aria-label="جارٍ التحميل">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-60 w-full rounded-xl" />
      ))}
    </div>
  );
}

/** Skeleton rows that match a table's column count, so the layout doesn't jump on load. */
export function TableSkeleton({ rows = 4, columns }: { rows?: number; columns: number }) {
  return (
    <div role="status" aria-label="جارٍ التحميل" className="divide-y rounded-xl border border-border/70 bg-card">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex h-16 items-center gap-6 px-4">
          {Array.from({ length: columns }, (_, col) => (
            <Skeleton key={col} className={col === 0 ? "h-4 w-1/4" : "h-4 flex-1"} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="grid min-h-56 place-items-center gap-3 rounded-xl border border-dashed p-8 text-center">
      <p className="font-medium text-destructive">{message}</p>
      {onRetry && <Button variant="outline" className="h-10 sm:h-8" onClick={onRetry}>إعادة المحاولة</Button>}
    </div>
  );
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="grid min-h-56 place-items-center gap-2 rounded-xl border border-dashed p-8 text-center">
      <div className="grid justify-items-center gap-2">
        <SearchX aria-hidden="true" className="size-8 text-muted-foreground" />
        <p className="font-medium">{title}</p>
        {hint && <p className="max-w-sm text-sm text-muted-foreground">{hint}</p>}
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}

export function Pager({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <nav aria-label="التنقل بين الصفحات" className="flex items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground tabular-nums">
        صفحة {page.toLocaleString("ar-u-nu-latn")} من {pages.toLocaleString("ar-u-nu-latn")}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" className="h-10 sm:h-8" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <ChevronRight />السابق
        </Button>
        <Button variant="outline" className="h-10 sm:h-8" disabled={page >= pages} onClick={() => onChange(page + 1)}>
          التالي<ChevronLeft />
        </Button>
      </div>
    </nav>
  );
}
