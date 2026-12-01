import { useState } from "react";
import { Pencil } from "lucide-react";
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

/** Read + edit-description dictionary (ADM-021/022). `code` is fixed; components cannot be created. */
export function ServiceComponentsPanel() {
  const query = useServiceComponents();
  const { updateComponent } = useServiceMutations();
  const [editing, setEditing] = useState<ServiceComponentDto | null>(null);

  if (query.isLoading) return <TableSkeleton columns={4} rows={4} />;
  if (query.isError) return <ErrorState message={toApiError(query.error).message} onRetry={() => void query.refetch()} />;
  const items = query.data ?? [];
  if (items.length === 0) return <EmptyState title="لا توجد مكوّنات" hint="يُدار قاموس المكوّنات من الخادم." />;

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-border/70 bg-card">
        <Table className="min-w-[640px] table-fixed">
          <caption className="sr-only">قاموس مكوّنات الخدمات</caption>
          <colgroup><col className="w-[16%]" /><col className="w-[26%]" /><col className="w-[46%]" /><col className="w-[12%]" /></colgroup>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead scope="col" className="text-start">الرمز</TableHead>
              <TableHead scope="col" className="text-start">المكوّن</TableHead>
              <TableHead scope="col" className="text-start">الوصف</TableHead>
              <TableHead scope="col" className="text-end"><span className="sr-only">الإجراءات</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={String(item.id)} className="h-16">
                <TableCell className="px-4 font-mono text-xs" dir="ltr">{item.code}</TableCell>
                <TableCell className="px-4">
                  <span className="block truncate font-semibold">{item.nameAr}</span>
                  <span className="block truncate text-xs text-muted-foreground" dir="ltr" lang="en">{item.nameEn}</span>
                </TableCell>
                <TableCell className="px-4 text-muted-foreground"><span className="block truncate" title={item.description ?? undefined}>{item.description || "—"}</span></TableCell>
                <TableCell className="px-4 text-end">
                  <Button variant="ghost" size="icon" className="size-9 sm:size-8" aria-label={`تعديل ${item.nameAr}`} onClick={() => setEditing(item)}><Pencil /></Button>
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
          onSubmit={(patch) => updateComponent.mutateAsync({ id: editing.id, patch })}
        />
      )}
    </>
  );
}

function ComponentEditDialog({ component, onClose, onSubmit }: {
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
    if (!nameAr.trim() || !nameEn.trim()) return setError("أدخل الاسم بالعربية والإنكليزية.");

    const patch: ServiceComponentPatch = {};
    if (nameAr.trim() !== component.nameAr) patch.nameAr = nameAr.trim();
    if (nameEn.trim() !== component.nameEn) patch.nameEn = nameEn.trim();
    if (description.trim() !== (component.description ?? "")) patch.description = description.trim();
    if (Object.keys(patch).length === 0) return setError("لا توجد تغييرات لحفظها.");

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
          <DialogDescription>الرمز <span dir="ltr" className="font-mono">{component.code}</span> وسلوك المكوّن ثابتان، ويمكن تعديل الاسم والوصف فقط.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="comp-name-ar">الاسم بالعربية <span aria-hidden="true" className="text-destructive">*</span></Label>
              <Input id="comp-name-ar" value={nameAr} onChange={(e) => setNameAr(e.target.value)} required autoFocus />
            </div>
            <div className="space-y-2">
              <Label htmlFor="comp-name-en">الاسم بالإنكليزية <span aria-hidden="true" className="text-destructive">*</span></Label>
              <Input id="comp-name-en" dir="ltr" lang="en" className="text-start" value={nameEn} onChange={(e) => setNameEn(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="comp-description">الوصف <span className="text-xs font-normal text-muted-foreground">(اختياري)</span></Label>
            <Textarea id="comp-description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>إلغاء</Button>
            <Button type="submit" disabled={submitting}>{submitting ? "جارٍ الحفظ..." : "حفظ"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
