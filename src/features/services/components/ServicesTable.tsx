import { Link } from "react-router-dom";
import { Armchair, Boxes, Eye, House, Package, Pencil, Power, PowerOff } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ServiceDto } from "../api/services.types";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { RowActionsMenu } from "@/shared/components/RowActionsMenu";
import { DropdownMenuItem } from "@/shared/components/DropdownMenu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/Table";

const serviceIcons: Record<string, LucideIcon> = {
  "box-rental": Package,
  "box-rental-moving": Boxes,
  "furniture-moving": Armchair,
  "full-moving": House,
};

type Props = {
  items: ServiceDto[];
  onEdit: (service: ServiceDto) => void;
  onToggle: (service: ServiceDto) => void;
  /** Disables row actions while a status change is in flight (prevents duplicate submits). */
  busy?: boolean;
};

export const SERVICES_TABLE_COLUMNS = 5;

export function ServicesTable({ items, onEdit, onToggle, busy }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-card">
      <Table className="min-w-[720px] table-fixed">
        <caption className="sr-only">قائمة الخدمات</caption>
        <colgroup>
          <col className="w-[30%]" />
          <col className="w-[36%]" />
          <col className="w-[10%]" />
          <col className="w-[14%]" />
          <col className="w-[10%]" />
        </colgroup>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead scope="col" className="text-start">الخدمة</TableHead>
            <TableHead scope="col" className="text-start">الوصف</TableHead>
            <TableHead scope="col" className="text-center">الترتيب</TableHead>
            <TableHead scope="col" className="text-start">الحالة</TableHead>
            <TableHead scope="col" className="text-end"><span className="sr-only">الإجراءات</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((service) => {
            const ServiceIcon = serviceIcons[service.slug ?? ""] ?? Package;

            return (
              <TableRow key={String(service.id)} className="h-16">
                <TableCell className="px-4">
                  <Link
                    to={`/services/${encodeURIComponent(String(service.id))}`}
                    className="flex items-center gap-3 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <ServiceIcon className="size-[18px]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 truncate font-semibold hover:text-primary">{service.nameAr}</span>
                  </Link>
                </TableCell>
                <TableCell className="px-4 text-muted-foreground">
                  <span className="block truncate" title={service.description ?? undefined}>
                    {service.description || "—"}
                  </span>
                </TableCell>
                <TableCell className="px-4 text-center tabular-nums">
                  {service.displayOrder.toLocaleString("ar-u-nu-latn")}
                </TableCell>
                <TableCell className="px-4">
                  <StatusBadge
                    label={service.isActive ? "نشطة" : "غير نشطة"}
                    tone={service.isActive ? "success" : "muted"}
                  />
                </TableCell>
                <TableCell className="px-4 text-end">
                  <RowActionsMenu label={`إجراءات ${service.nameAr}`}>
                    <DropdownMenuItem asChild>
                      <Link to={`/services/${encodeURIComponent(String(service.id))}`}><Eye />عرض التفاصيل</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => onEdit(service)}><Pencil />تعديل</DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={busy}
                      variant={service.isActive ? "destructive" : "default"}
                      onSelect={() => onToggle(service)}
                    >
                      {service.isActive ? <PowerOff /> : <Power />}
                      {service.isActive ? "تعطيل" : "تفعيل"}
                    </DropdownMenuItem>
                  </RowActionsMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
