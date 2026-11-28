import { lazy, Suspense, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpLeft,
  Boxes,
  Check,
  CircleHelp,
  Package,
  PackageX,
  RefreshCw,
  UsersRound,
} from "lucide-react";
import { useOverview, useDecideRetirementRequest, useRetirementRequest } from "../hooks/useOverview";
import { boxStatuses, type BoxStatus, type DemoRetirementRequest } from "@/shared/types";
import { demoEmployeeIds } from "../api/operations";
import { useServices } from "@/features/services/hooks/useServices";
import { toApiError } from "@/shared/api";

import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { Skeleton } from "@/shared/components/Skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/Card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/Table";
import { Textarea } from "@/shared/components/Textarea";

const InventoryDonutChart = lazy(() => import("../components/InventoryDonutChart"));

const boxStatusLabels: Record<BoxStatus, string> = {
  AVAILABLE: "متاح",
  ASSIGNED: "مخصص",
  DELIVERED: "تم التسليم",
  PENDING_INSPECTION: "بانتظار الفحص",
  MISSING: "مفقود",
  DAMAGED: "تالف",
  UNDER_MAINTENANCE: "قيد الصيانة",
  RETIRED: "خارج الخدمة",
};

const dateTimeFormatter = new Intl.DateTimeFormat("ar-u-nu-latn", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatDate(value: string) {
  return dateTimeFormatter.format(new Date(value));
}

function errorMessage(error: unknown) {
  return toApiError(error).message;
}

function SummaryCard({
  label,
  value,
  note,
  icon: Icon,
  index,
}: {
  label: string;
  value: number | null;
  note: string;
  icon: typeof Boxes;
  index: number;
}) {
  return (
    <Card
      className="relative min-h-36 border-border/70 bg-card/80 py-0 shadow-none transition-all duration-300 hover:-translate-y-1 hover:shadow-lg motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 motion-safe:fill-mode-both"
      style={{ animationDelay: `${index * 65}ms` }}
    >
      <CardContent className="flex h-full items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
            {value === null ? "—" : value.toLocaleString("ar-u-nu-latn")}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">{note}</p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}

function RequestsTable({
  requests,
  onOpen,
}: {
  requests: DemoRetirementRequest[];
  onOpen: (id: string) => void;
}) {
  if (requests.length === 0) {
    return (
      <div className="grid min-h-44 place-items-center rounded-lg border border-dashed p-6 text-center">
        <div>
          <Check className="mx-auto mb-2 size-6 text-emerald-600" />
          <p className="font-medium">لا توجد طلبات بانتظار المراجعة</p>
          <p className="mt-1 text-sm text-muted-foreground">جميع الطلبات تمت مراجعتها.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border/70">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="text-right">رقم الصندوق</TableHead>
            <TableHead className="text-right">سبب الطلب</TableHead>
            <TableHead className="text-right">تاريخ الإرسال</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-left">الإجراء</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request, index) => (
            <TableRow
              key={request.id}
              className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:fill-mode-both"
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <TableCell className="font-medium" dir="ltr">{request.box.boxNumber}</TableCell>
              <TableCell className="max-w-48 truncate">{request.reason}</TableCell>
              <TableCell className="whitespace-nowrap">{formatDate(request.submittedAt)}</TableCell>
              <TableCell>
                <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300">
                  معلّق
                </Badge>
              </TableCell>
              <TableCell className="text-end">
                <Button variant="ghost" size="sm" onClick={() => onOpen(request.id)}>
                  مراجعة <ArrowUpLeft />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function OverviewPage() {
  const overview = useOverview();
  const services = useServices();
  const decide = useDecideRetirementRequest();
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [decision, setDecision] = useState<"APPROVE" | "REJECT" | null>(null);
  const [decisionReason, setDecisionReason] = useState("");
  const request = useRetirementRequest(selectedRequestId);

  const boxes = overview.data?.boxes;
  const boxCounts = useMemo(
    () =>
      Object.fromEntries(
        boxStatuses.map((status) => [
          status,
          (boxes ?? []).filter((box) => box.status === status).length,
        ]),
      ) as Record<BoxStatus, number>,
    [boxes],
  );
  const sortedRequests = useMemo(
    () =>
      [...(overview.data?.pendingRetirementRequests ?? [])]
        .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt))
        .slice(0, 6),
    [overview.data?.pendingRetirementRequests],
  );

  const totalBoxes = boxes?.length ?? null;
  const pendingCount = overview.data?.pendingRetirementRequests.length ?? null;
  const totalServices = services.data?.length ?? null;

  const closeRequest = () => {
    setSelectedRequestId(null);
    setDecision(null);
    setDecisionReason("");
  };

  const submitDecision = () => {
    if (!selectedRequestId || !decision) return;
    decide.mutate(
      {
        id: selectedRequestId,
        decision,
        ...(decisionReason.trim() ? { decisionReason: decisionReason.trim() } : {}),
      },
      { onSuccess: closeRequest },
    );
  };

  const refreshDashboard = () => {
    void overview.refetch();
    void services.refetch();
  };

  return (
    <>
      <div
        dir="rtl"
        className="flex min-w-0 flex-col gap-6 px-4 pb-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500 sm:px-6 lg:gap-8 lg:px-8"
      >
        <div className="flex min-w-0 items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <PageHeader
              flush
              title="مركز العمليات"
              description="صورة واضحة للمخزون والخدمات والطلبات التي تحتاج إلى متابعة."
              actions={
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="border-brand-coral/30 bg-brand-coral/10 text-brand-coral">
                    بيانات تجريبية
                  </Badge>
                  <Button variant="outline" onClick={refreshDashboard} disabled={overview.isFetching || services.isFetching}>
                    <RefreshCw className={overview.isFetching || services.isFetching ? "animate-spin" : ""} />
                    تحديث
                  </Button>
                </div>
              }
            />
          </div>
       
        </div>

        <section aria-label="ملخص العمليات" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="إجمالي الصناديق"
            value={totalBoxes}
            note={overview.isError ? errorMessage(overview.error) : "من بيانات المخزون التجريبية"}
            icon={Boxes}
            index={0}
          />
          <SummaryCard
            label="الموظفون"
            value={demoEmployeeIds.length}
            note="عدد توضيحي في بيانات العرض"
            icon={UsersRound}
            index={1}
          />
          <SummaryCard
            label="الخدمات"
            value={totalServices}
            note={services.isError ? errorMessage(services.error) : "من كتالوج الخدمات"}
            icon={Package}
            index={2}
          />
          <SummaryCard
            label="طلبات الإخراج المعلقة"
            value={pendingCount}
            note="بانتظار قرار المراجعة"
            icon={AlertTriangle}
            index={3}
          />
        </section>

        <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1.45fr)]">
          <Card className="min-w-0 border-border/70 bg-card/85 shadow-none">
            <CardHeader className="flex-row items-start justify-between gap-3">
              <div>
                <CardTitle className="text-lg">توزيع الصناديق</CardTitle>
                <CardDescription className="mt-1">حسب الحالة الحالية في المخزون</CardDescription>
              </div>
              <Badge variant="secondary">{totalBoxes ?? "—"} صندوق</Badge>
            </CardHeader>
            <CardContent>
              {overview.isLoading ? (
                <Skeleton className="mx-auto h-60 w-60 rounded-full" />
              ) : overview.isError ? (
                <div className="grid min-h-60 place-items-center gap-3 text-center">
                  <PackageX className="size-7 text-muted-foreground" />
                  <p className="text-sm text-destructive">{errorMessage(overview.error)}</p>
                  <Button variant="outline" size="sm" onClick={() => void overview.refetch()}>إعادة المحاولة</Button>
                </div>
              ) : totalBoxes === 0 ? (
                <div className="grid min-h-60 place-items-center text-center text-sm text-muted-foreground">
                  لا توجد صناديق مسجلة في العرض التجريبي.
                </div>
              ) : (
                <Suspense fallback={<Skeleton className="mx-auto h-60 w-60 rounded-full" />}>
                  <InventoryDonutChart
                    counts={boxCounts}
                    labels={boxStatusLabels}
                    total={totalBoxes ?? 0}
                  />
                </Suspense>
              )}
            </CardContent>
          </Card>

          <Card className="min-w-0 border-border/70 bg-card/85 shadow-none">
            <CardHeader className="flex-row items-start justify-between gap-3">
              <div>
                <CardTitle className="text-lg">تحتاج إلى انتباهك</CardTitle>
                <CardDescription className="mt-1">
                  طلبات إخراج الصناديق بانتظار المراجعة.
                </CardDescription>
              </div>
              {pendingCount !== null && (
                <Badge variant={pendingCount > 0 ? "destructive" : "secondary"}>
                  {pendingCount.toLocaleString("ar-u-nu-latn")} معلّق
                </Badge>
              )}
            </CardHeader>
            <CardContent>
              {overview.isLoading ? (
                <div className="space-y-3">
                  {[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-11 w-full" />)}
                </div>
              ) : overview.isError ? (
                <div className="grid min-h-44 place-items-center gap-3 rounded-lg border border-dashed p-5 text-center">
                  <p className="text-sm text-destructive">{errorMessage(overview.error)}</p>
                  <Button variant="outline" size="sm" onClick={() => void overview.refetch()}>إعادة المحاولة</Button>
                </div>
              ) : (
                <RequestsTable requests={sortedRequests} onOpen={setSelectedRequestId} />
              )}
              {pendingCount !== null && pendingCount > sortedRequests.length && (
                <p className="mt-3 text-xs text-muted-foreground">يعرض أحدث {sortedRequests.length} طلبات.</p>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="flex flex-col gap-4 rounded-xl border border-border/70 bg-muted/35 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <CircleHelp className="size-5" />
            </span>
            <div>
              <h2 className="font-semibold">اختصارات التشغيل</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                ابدأ بإضافة خدمة أو راجع الطلبات التي تحتاج إلى قرار.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/services?create=1"><Package />إضافة خدمة<ArrowUpLeft /></Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => sortedRequests[0] && setSelectedRequestId(sortedRequests[0].id)}
              disabled={sortedRequests.length === 0 || overview.isLoading || overview.isError}
            >
              <AlertTriangle />مراجعة أحدث طلب
            </Button>
          </div>
        </section>
      </div>

      <Dialog
        open={Boolean(selectedRequestId)}
        onOpenChange={(open) => {
          if (!open) closeRequest();
        }}
      >
        <DialogContent dir="rtl" className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
          {request.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : request.isError || !request.data ? (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>تعذّر تحميل تفاصيل الطلب</DialogTitle>
                <DialogDescription>{errorMessage(request.error)} حاول مرة أخرى أو أغلق النافذة.</DialogDescription>
              </DialogHeader>
              <Button variant="outline" onClick={() => void request.refetch()}>إعادة المحاولة</Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>
                  {decision === "APPROVE"
                    ? "تأكيد الموافقة على الطلب؟"
                    : decision === "REJECT"
                      ? "تأكيد رفض الطلب؟"
                      : `طلب إخراج الصندوق · ${request.data.box.boxNumber}`}
                </DialogTitle>
                <DialogDescription>
                  {decision
                    ? "سيتم حفظ القرار ضمن بيانات العرض التجريبي."
                    : `تاريخ الإرسال: ${formatDate(request.data.submittedAt)}`}
                </DialogDescription>
              </DialogHeader>
              {!decision ? (
                <div className="space-y-4">
                  <div className="rounded-lg bg-muted/60 p-4">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground">سبب الطلب</p>
                    <p className="mt-2 text-sm leading-relaxed">{request.data.reason}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">حالة الصندوق</span>
                    <Badge variant="outline">{boxStatusLabels[request.data.box.status]}</Badge>
                  </div>
                  {request.data.evidenceUrls && request.data.evidenceUrls.length > 0 && (
                    <div>
                      <p className="mb-2 text-sm font-medium">المرفقات</p>
                      <ul className="space-y-1">
                        {request.data.evidenceUrls.map((url) => (
                          <li key={url} className="truncate text-sm text-primary">
                            <a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{url}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <label htmlFor="decision-reason" className="text-sm font-medium">سبب القرار (اختياري)</label>
                  <Textarea
                    id="decision-reason"
                    value={decisionReason}
                    onChange={(event) => setDecisionReason(event.target.value)}
                    rows={3}
                  />
                </div>
              )}
              <DialogFooter>
                {decision ? (
                  <>
                    <Button variant="outline" onClick={() => setDecision(null)} disabled={decide.isPending}>رجوع</Button>
                    <Button
                      variant={decision === "REJECT" ? "destructive" : "default"}
                      onClick={submitDecision}
                      disabled={decide.isPending}
                    >
                      {decide.isPending ? "جارٍ الحفظ..." : "حفظ القرار"}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" onClick={() => setDecision("REJECT")}>رفض الطلب</Button>
                    <Button onClick={() => setDecision("APPROVE")}>الموافقة على الطلب</Button>
                  </>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
