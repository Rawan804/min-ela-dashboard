import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { CreateBoxBatchRequest, CreateBoxBatchResponse } from "@/shared/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { Label } from "@/shared/components/Label";
import { MAX_BATCH_QUANTITY } from "../constants";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateBoxBatchRequest) => Promise<CreateBoxBatchResponse>;
  onViewList: () => void;
};

const PREVIEW_COUNT = 5;

export function CreateBatchDialog({ open, onOpenChange, onSubmit, onViewList }: Props) {
  const [quantity, setQuantity] = useState("");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CreateBoxBatchResponse | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(quantity);
    if (!Number.isInteger(amount) || amount < 1 || amount > MAX_BATCH_QUANTITY) {
      setError(`عدد الصناديق يجب أن يكون رقماً صحيحاً بين 1 و${MAX_BATCH_QUANTITY.toLocaleString("ar-u-nu-latn")}.`);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const batchReference = reference.trim();
      const response = await onSubmit({
        quantity: amount,
        ...(batchReference ? { batchReference } : {}),
      });
      setResult(response);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "تعذّر إنشاء الدفعة.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
        {result ? (
          <div className="space-y-4">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle2 className="size-5 text-emerald-600" />
                تم إنشاء الدفعة
              </DialogTitle>
              <DialogDescription>
                أنشأ النظام رقماً فريداً ورمز QR لكل صندوق.
              </DialogDescription>
            </DialogHeader>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-border/70 bg-muted/30 p-3">
                <dt className="text-muted-foreground">عدد الصناديق</dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums">
                  {result.createdCount.toLocaleString("ar-u-nu-latn")}
                </dd>
              </div>
              <div className="min-w-0 rounded-xl border border-border/70 bg-muted/30 p-3">
                <dt className="text-muted-foreground">رقم الدفعة</dt>
                <dd dir="ltr" className="mt-1 truncate text-end font-mono text-xs" title={result.batchId}>
                  {result.batchId}
                </dd>
              </div>
            </dl>

            {result.boxes.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">أول الصناديق المنشأة</p>
                <ul className="divide-y divide-border/70 rounded-xl border border-border/70">
                  {result.boxes.slice(0, PREVIEW_COUNT).map((box) => (
                    <li key={box.id} dir="ltr" className="px-3 py-2 text-end font-mono text-sm">
                      {box.boxNumber}
                    </li>
                  ))}
                </ul>
                {result.boxes.length > PREVIEW_COUNT && (
                  <p className="text-xs text-muted-foreground">
                    و{(result.boxes.length - PREVIEW_COUNT).toLocaleString("ar-u-nu-latn")} صندوقاً آخر.
                  </p>
                )}
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                إغلاق
              </Button>
              <Button type="button" onClick={onViewList}>
                عرض في القائمة
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>إنشاء دفعة صناديق</DialogTitle>
              <DialogDescription>
                أدخل عدد الصناديق المشتراة. سيولّد النظام رقماً فريداً ورمز QR لكل صندوق.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="batch-quantity">عدد الصناديق</Label>
                <Input
                  id="batch-quantity"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={MAX_BATCH_QUANTITY}
                  step={1}
                  placeholder="100"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  من 1 إلى {MAX_BATCH_QUANTITY.toLocaleString("ar-u-nu-latn")} صندوق في الدفعة الواحدة.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="batch-reference">مرجع الدفعة (اختياري)</Label>
                <Input
                  id="batch-reference"
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  placeholder="مثال: فاتورة المورد رقم 2041"
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
                  إلغاء
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "جارٍ الإنشاء..." : "إنشاء الدفعة"}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
