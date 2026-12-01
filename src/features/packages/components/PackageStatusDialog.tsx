import { useState } from "react";
import { toApiError } from "@/shared/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import { Button } from "@/shared/components/Button";
import { Label } from "@/shared/components/Label";
import { Textarea } from "@/shared/components/Textarea";

type Props = {
  packageName: string;
  /** The state the package is being moved to. */
  nextActive: boolean;
  onClose: () => void;
  /** PATCH body requires `reason` for packages (spec ADM-024), so activation asks for one too. */
  onSubmit: (reason: string) => Promise<unknown>;
};

export function PackageStatusDialog({ packageName, nextActive, onClose, onSubmit }: Props) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const verb = nextActive ? "تفعيل" : "تعطيل";

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (!reason.trim()) return setError("اكتب سبب التغيير.");
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(reason.trim());
      onClose();
    } catch (e) {
      setError(toApiError(e).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !submitting && onClose()}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{verb} الباقة؟</DialogTitle>
          <DialogDescription>
            {nextActive
              ? `ستصبح «${packageName}» متاحة للعملاء في الطلبات الجديدة.`
              : `لن تظهر «${packageName}» للعملاء في الطلبات الجديدة. الاتفاقات القائمة لا تتغير.`}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="package-status-reason">السبب <span aria-hidden="true" className="text-destructive">*</span></Label>
            <Textarea id="package-status-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} required aria-required="true"
              aria-invalid={Boolean(error)} aria-describedby={error ? "package-status-error" : undefined} autoFocus />
          </div>
          {error && <p id="package-status-error" role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>تراجع</Button>
            <Button type="submit" variant={nextActive ? "default" : "destructive"} disabled={submitting}>
              {submitting ? "جارٍ التنفيذ..." : `${verb} الباقة`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
