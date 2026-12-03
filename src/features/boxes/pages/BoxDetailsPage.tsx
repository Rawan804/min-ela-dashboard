import { Link, useParams } from "react-router-dom";
import { ChevronLeft, History, QrCode } from "lucide-react";
import { useBox, useBoxHistory } from "../hooks/useBoxes";
import { BoxStatusBadge } from "../components/BoxStatusBadge";
import { BoxQrCode } from "../components/BoxQrCode";
import { BoxHistoryTimeline } from "../components/BoxHistoryTimeline";
import { dateFormatter } from "../constants";
import { toApiError } from "@/shared/api";
import { paths } from "@/app/navigation";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { Skeleton } from "@/shared/components/Skeleton";
import { Card, CardContent } from "@/shared/components/Card";

export default function BoxDetailsPage() {
  const { boxId } = useParams<{ boxId: string }>();
  const box = useBox(boxId);
  const history = useBoxHistory(boxId);

  const demoBadge = (
    <Badge variant="outline" className="border-brand-coral/30 bg-brand-coral/10 text-brand-coral">
      بيانات تجريبية
    </Badge>
  );

  return (
    <div
      dir="rtl"
      className="flex min-w-0 flex-col gap-5 px-4 pb-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:px-6 lg:gap-6 lg:px-8"
    >
      <nav aria-label="مسار التنقل" className="-mb-2">
        <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link
              to={`/${paths.boxes}`}
              className="rounded-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              الصناديق
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronLeft className="size-4" />
          </li>
          <li aria-current="page" dir="ltr" className="font-mono font-medium text-foreground">
            {box.data?.boxNumber ?? "…"}
          </li>
        </ol>
      </nav>

      <PageHeader
        flush
        title={box.data ? box.data.boxNumber : "تفاصيل الصندوق"}
        description="بيانات الصندوق ورمز QR وسجل تغيّر حالته."
        actions={demoBadge}
      />

      {box.isLoading ? (
        <div className="space-y-3 rounded-xl border border-border/70 bg-card/70 p-5">
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-14 w-full" />
          ))}
        </div>
      ) : box.isError || !box.data ? (
        <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
          <p className="font-semibold text-destructive">
            {box.error ? toApiError(box.error).message : "تعذّر تحميل بيانات الصندوق."}
          </p>
          <Button variant="outline" onClick={() => void box.refetch()}>إعادة المحاولة</Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex min-w-0 flex-col gap-4">
            <Card className="border-border/70 bg-card/80 py-0 shadow-none">
              <CardContent className="p-5">
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm text-muted-foreground">رقم الصندوق</dt>
                    <dd dir="ltr" className="mt-1 text-end font-mono font-semibold">
                      {box.data.boxNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">الحالة</dt>
                    <dd className="mt-1"><BoxStatusBadge status={box.data.status} /></dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-sm text-muted-foreground">رقم الدفعة</dt>
                    <dd dir="ltr" className="mt-1 truncate text-end font-mono text-sm">
                      {box.data.batchId ?? "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">تاريخ الإنشاء</dt>
                    <dd className="mt-1 text-sm">
                      {box.data.createdAt ? dateFormatter.format(new Date(box.data.createdAt)) : "—"}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card className="border-border/70 bg-card/80 py-0 shadow-none">
              <CardContent className="space-y-4 p-5">
                <h2 className="flex items-center gap-2 font-semibold">
                  <History className="size-4 text-primary" />
                  سجل الحالة
                </h2>
                {history.isLoading ? (
                  <div className="space-y-3">
                    {[0, 1, 2].map((row) => (
                      <Skeleton key={row} className="h-12 w-full" />
                    ))}
                  </div>
                ) : history.isError ? (
                  <div className="grid place-items-center gap-3 p-6 text-center">
                    <p className="text-sm font-semibold text-destructive">
                      {toApiError(history.error).message}
                    </p>
                    <Button variant="outline" onClick={() => void history.refetch()}>
                      إعادة المحاولة
                    </Button>
                  </div>
                ) : !history.data || history.data.length === 0 ? (
                  <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                    لا يوجد سجل تغيّر حالة لهذا الصندوق بعد.
                  </p>
                ) : (
                  <BoxHistoryTimeline items={history.data} />
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="h-fit border-border/70 bg-card/80 py-0 shadow-none">
            <CardContent className="space-y-4 p-5">
              <h2 className="flex items-center gap-2 font-semibold">
                <QrCode className="size-4 text-primary" />
                رمز QR
              </h2>
              <BoxQrCode value={box.data.qrCode} boxNumber={box.data.boxNumber} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
