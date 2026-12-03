import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/shared/components/Button";

type Props = {
  page: number;
  totalPages: number;
  busy: boolean;
  onPage: (page: number) => void;
};

export function Pager({ page, totalPages, busy, onPage }: Props) {
  return (
    <nav
      aria-label="التنقل بين الصفحات"
      className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3"
    >
      <Button variant="outline" size="sm" disabled={page <= 1 || busy} onClick={() => onPage(page - 1)}>
        <ChevronRight />
        السابق
      </Button>
      <span className="text-sm text-muted-foreground tabular-nums">
        صفحة {page.toLocaleString("ar-u-nu-latn")} من {totalPages.toLocaleString("ar-u-nu-latn")}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages || busy}
        onClick={() => onPage(page + 1)}
      >
        التالي
        <ChevronLeft />
      </Button>
    </nav>
  );
}
