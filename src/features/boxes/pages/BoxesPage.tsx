import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  Plus,
  Search,
} from "lucide-react";
import { useBoxes, useCreateBoxBatch } from "../hooks/useBoxes";
import { CreateBatchDialog } from "../components/CreateBatchDialog";
import { BoxStatusBadge } from "../components/BoxStatusBadge";
import {
  BOX_STATUSES,
  PAGE_SIZE,
  boxStatusLabels,
  dateFormatter,
  isBoxStatus,
  type BoxStatus,
} from "../constants";
import { toApiError } from "@/shared/api";
import type { Box } from "@/shared/types";
import { paths } from "@/app/navigation";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { Input } from "@/shared/components/Input";
import { Skeleton } from "@/shared/components/Skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/Tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/Table";

type BoxFilter = "all" | BoxStatus;

export default function BoxesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const statusParam = searchParams.get("status");
  const filter: BoxFilter = isBoxStatus(statusParam) ? statusParam : "all";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const query = searchParams.get("q") ?? "";

  const [searchInput, setSearchInput] = useState(query);
  const [batchOpen, setBatchOpen] = useState(() => searchParams.get("create") === "1");

  const boxes = useBoxes({
    page,
    limit: PAGE_SIZE,
    status: filter === "all" ? undefined : filter,
    search: query || undefined,
  });
  const { data = [], isLoading, isError, isPlaceholderData, refetch } = boxes;
  const createBatch = useCreateBoxBatch();

  const updateParams = useCallback(
    (patch: Record<string, string | null>) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(patch)) {
            if (value === null || value === "") next.delete(key);
            else next.set(key, value);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  useEffect(() => {
    if (searchParams.get("create") !== "1") return;
    updateParams({ create: null });
  }, [searchParams, updateParams]);

  // Debounce the search box (300ms) before it reaches the URL / API.
  useEffect(() => {
    const timer = setTimeout(() => {
      const term = searchInput.trim();
      if (term !== query) updateParams({ q: term || null, page: null });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, query, updateParams]);

  const hasNext = data.length === PAGE_SIZE;
  const hasFilters = filter !== "all" || Boolean(query);

  const openDetails = (box: Box) => navigate(`/${paths.boxes}/${box.id}`);

  const viewCreatedBatch = () => {
    setBatchOpen(false);
    setSearchInput("");
    updateParams({ status: null, q: null, page: null });
  };

  return (
    <>
      <div
        dir="rtl"
        className="flex min-w-0 flex-col gap-5 px-4 pb-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:px-6 lg:gap-6 lg:px-8"
      >
        <PageHeader
          flush
          title="الصناديق"
          description="متابعة الصناديق وحالتها وإنشاء دفعات جديدة منها."
          actions={
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-brand-coral/30 bg-brand-coral/10 text-brand-coral">
                بيانات تجريبية
              </Badge>
              <Button onClick={() => setBatchOpen(true)}>
                <Plus />
                إنشاء دفعة
              </Button>
            </div>
          }
        />

        <section className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-full overflow-x-auto pb-1">
            <Tabs
              value={filter}
              onValueChange={(value) =>
                updateParams({ status: value === "all" ? null : value, page: null })
              }
            >
              <TabsList>
                <TabsTrigger value="all">كل الصناديق</TabsTrigger>
                {BOX_STATUSES.map((status) => (
                  <TabsTrigger key={status} value={status}>
                    {boxStatusLabels[status]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="ابحث برقم الصندوق"
              className="ps-9"
              aria-label="البحث في الصناديق"
            />
          </div>
        </section>

        {isLoading ? (
          <div className="space-y-3 rounded-xl border border-border/70 bg-card/70 p-5">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-14 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <p className="font-semibold text-destructive">
              {boxes.error ? toApiError(boxes.error).message : "تعذّر تحميل الصناديق."}
            </p>
            <Button variant="outline" onClick={() => refetch()}>إعادة المحاولة</Button>
          </div>
        ) : data.length === 0 ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <PackageOpen className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {hasFilters
                ? "لا توجد صناديق تطابق البحث أو التصفية."
                : "لا توجد صناديق حتى الآن. أنشئ دفعتك الأولى."}
            </p>
            {!hasFilters && (
              <Button onClick={() => setBatchOpen(true)}><Plus />إنشاء دفعة</Button>
            )}
          </div>
        ) : (
          <section
            aria-label="جدول الصناديق"
            aria-busy={isPlaceholderData}
            className={`overflow-hidden rounded-xl border border-border/70 bg-card/75 transition-opacity ${
              isPlaceholderData ? "opacity-60" : ""
            }`}
          >
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="min-w-48 text-right">رقم الصندوق</TableHead>
                  <TableHead className="min-w-32 text-right">الحالة</TableHead>
                  <TableHead className="min-w-32 text-right">الدفعة</TableHead>
                  <TableHead className="min-w-36 text-right">تاريخ الإنشاء</TableHead>
                  <TableHead className="w-12">
                    <span className="sr-only">فتح التفاصيل</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((box, index) => (
                  <TableRow
                    key={box.id}
                    onClick={() => openDetails(box)}
                    className="group cursor-pointer transition-colors hover:bg-muted/50 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:fill-mode-both"
                    style={{ animationDelay: `${index * 35}ms` }}
                  >
                    <TableCell className="py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                          <PackageOpen className="size-5" />
                        </span>
                        <Link
                          to={`/${paths.boxes}/${box.id}`}
                          onClick={(event) => event.stopPropagation()}
                          dir="ltr"
                          className="rounded-sm font-mono font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {box.boxNumber}
                        </Link>
                      </div>
                    </TableCell>
                    <TableCell>
                      <BoxStatusBadge status={box.status} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {box.batchId ? (
                        <span dir="ltr" className="font-mono" title={box.batchId}>
                          {box.batchId.slice(0, 8)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {box.createdAt ? dateFormatter.format(new Date(box.createdAt)) : "—"}
                    </TableCell>
                    <TableCell className="w-12 text-muted-foreground">
                      <ChevronLeft
                        aria-hidden="true"
                        className="size-4 transition-transform group-hover:-translate-x-1 group-hover:text-foreground"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <nav
              aria-label="التنقل بين الصفحات"
              className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || isPlaceholderData}
                onClick={() => updateParams({ page: page - 1 > 1 ? String(page - 1) : null })}
              >
                <ChevronRight />
                السابق
              </Button>
              <span className="text-sm text-muted-foreground tabular-nums">
                صفحة {page.toLocaleString("ar-u-nu-latn")}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={!hasNext || isPlaceholderData}
                onClick={() => updateParams({ page: String(page + 1) })}
              >
                التالي
                <ChevronLeft />
              </Button>
            </nav>
          </section>
        )}
      </div>

      {batchOpen && (
        <CreateBatchDialog
          key="new-batch"
          open
          onOpenChange={setBatchOpen}
          onSubmit={createBatch.mutateAsync}
          onViewList={viewCreatedBatch}
        />
      )}
    </>
  );
}
