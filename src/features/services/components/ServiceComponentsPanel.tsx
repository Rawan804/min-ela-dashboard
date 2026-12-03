
import { useState } from "react";
import { Pencil, Layers3 } from "lucide-react";
import { useServiceComponents } from "../hooks/useServices";
import { useServiceMutations } from "../hooks/useServiceMutations";
import type { ServiceComponentDto, ServiceComponentPatch } from "../api/services.types";
import { toApiError } from "@/shared/api";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { Label } from "@/shared/components/Label";
import { Textarea } from "@/shared/components/Textarea";
import { EmptyState, ErrorState, TableSkeleton } from "@/shared/components/ListStates";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/Table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";

export function ServiceComponentsPanel() {
  const query = useServiceComponents();
  const { updateComponent } = useServiceMutations();
  const [editing, setEditing] = useState<ServiceComponentDto | null>(null);

  if (query.isLoading) return <TableSkeleton columns={3} rows={4} />;
  if (query.isError) {
    return (
      <ErrorState
        message={toApiError(query.error).message}
        onRetry={() => void query.refetch()}
      />
    );
  }

  const items = query.data ?? [];

  if (items.length === 0) {
    return (
      <EmptyState
        title="لا توجد مكوّنات"
        hint="يُدار قاموس المكوّنات من الخادم."
      />
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
        <div className="flex items-center justify-between border-b border-border/70 bg-muted/20 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Layers3 className="size-5" />
            </div>
            <div>
              <h3 className="font-semibold">مكوّنات النظام</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {items.length.toLocaleString("ar-u-nu-latn")} مكوّن مسجل
              </p>
            </div>
          </div>
        </div>

        <Table className="min-w-[540px] table-fixed">
          <caption className="sr-only">قاموس مكوّنات الخدمات</caption>

          <colgroup>
            <col className="w-[23%]" />
            <col className="w-[57%]" />
            <col className="w-[20%]" />
          </colgroup>

          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="h-12 px-5 text-start font-semibold">
                المكوّن
              </TableHead>
              <TableHead className="h-12 px-5 text-start font-semibold">
                الوصف
              </TableHead>
              <TableHead className="h-12 px-5 text-end font-semibold">
                الإجراءات
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {items.map((item) => (
              <TableRow
                key={String(item.id)}
                className="group transition-colors hover:bg-muted/20"
              >
                <TableCell className="px-5 py-4">
                  <div className="flex min-w-0 flex-col items-start gap-2">
                    <span className="font-semibold text-foreground">
                      {item.nameAr}
                    </span>
                    <span
                      dir="ltr"
                      className="rounded-md border border-border/70 bg-muted/50 px-2 py-1 font-mono text-[11px] text-muted-foreground"
                    >
                      {item.code}
                    </span>
                  </div>
                </TableCell>

                <TableCell className="px-5 py-4">
                  <p
                    className="line-clamp-2 text-sm leading-6 text-muted-foreground"
                    title={item.description ?? undefined}
                  >
                    {item.description || "لا يوجد وصف"}
                  </p>
                </TableCell>

                <TableCell className="px-5 py-4 text-end">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 gap-2"
                    aria-label={`تعديل ${item.nameAr}`}
                    onClick={() => setEditing(item)}
                  >
                    <Pencil className="size-3.5" />
                    <span>تعديل</span>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editing && (
        <ComponentEditDialog
          component={editing}
          onClose={() => setEditing(null)}
          onSubmit={(patch) =>
            updateComponent.mutateAsync({ id: editing.id, patch })
          }
        />
      )}
    </>
  );
}

function ComponentEditDialog({
  component,
  onClose,
  onSubmit,
}: {
  component: ServiceComponentDto;
  onClose: () => void;
  onSubmit: (patch: ServiceComponentPatch) => Promise<unknown>;
}) {
  const [nameAr, setNameAr] = useState(component.nameAr);
  const [nameEn, setNameEn] = useState(component.nameEn);
  const [description, setDescription] = useState(component.description ?? "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    if (!nameAr.trim() || !nameEn.trim()) {
      setError("أدخل الاسم بالعربية والإنكليزية.");
      return;
    }

    const patch: ServiceComponentPatch = {};

    if (nameAr.trim() !== component.nameAr) {
      patch.nameAr = nameAr.trim();
    }

    if (nameEn.trim() !== component.nameEn) {
      patch.nameEn = nameEn.trim();
    }

    if (description.trim() !== (component.description ?? "")) {
      patch.description = description.trim();
    }

    if (Object.keys(patch).length === 0) {
      setError("لا توجد تغييرات لحفظها.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await onSubmit(patch);
      onClose();
    } catch (e) {
      setError(toApiError(e).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !submitting && onClose()}>
      <DialogContent dir="rtl" className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>تعديل المكوّن</DialogTitle>
          <DialogDescription>
            يمكنك تعديل الاسم والوصف، بينما يبقى الرمز وسلوك المكوّن ثابتين.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-5" noValidate>
          <div className="rounded-xl bg-muted/40 p-3">
            <p className="mb-1 text-xs text-muted-foreground">رمز المكوّن</p>
            <span dir="ltr" className="font-mono text-sm font-semibold">
              {component.code}
            </span>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comp-name-ar">
              الاسم بالعربية <span className="text-destructive">*</span>
            </Label>
            <Input
              id="comp-name-ar"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="comp-name-en">
              الاسم بالإنكليزية <span className="text-destructive">*</span>
            </Label>
            <Input
              id="comp-name-en"
              dir="ltr"
              lang="en"
              className="text-start"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="comp-description">
              الوصف <span className="text-xs font-normal text-muted-foreground">(اختياري)</span>
            </Label>
            <Textarea
              id="comp-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اكتب وصفاً مختصراً للمكوّن..."
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "جارٍ الحفظ..." : "حفظ التغييرات"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
