import { Link } from "react-router-dom";
import { Building2, Eye, House, Package, Pencil, Power, PowerOff, Sparkles, UsersRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PackageDto } from "../api/packages.types";
import { categoryLabel } from "./packageDisplay";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { RowActionsMenu } from "@/shared/components/RowActionsMenu";
import { DropdownMenuItem } from "@/shared/components/DropdownMenu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/Table";

const packageIcons: Record<string, LucideIcon> = {
  FULL_STUDIO: House,
  FULL_FAMILY: UsersRound,
  FULL_OFFICE: Building2,
  FULL_PREMIUM: Sparkles,
};

type Props = {
  items: PackageDto[];
  onEdit: (item: PackageDto) => void;
  onToggle: (item: PackageDto) => void;
};

export const PACKAGES_TABLE_COLUMNS = 5;

/** Deliberately concise: everything else (components, eligibility, English name) lives on the details page. */
export function PackagesTable({ items, onEdit, onToggle }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-card">
      <Table className="min-w-[640px] table-fixed">
        <caption className="sr-only">قائمة الباقات</caption>
        <colgroup>
          <col className="w-[44%]" />
          <col className="w-[22%]" />
          <col className="w-[10%]" />
          <col className="w-[14%]" />
          <col className="w-[10%]" />
        </colgroup>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead scope="col" className="text-start">الباقة</TableHead>
            <TableHead scope="col" className="text-start">نوع العقار</TableHead>
            <TableHead scope="col" className="text-center">الترتيب</TableHead>
            <TableHead scope="col" className="text-start">الحالة</TableHead>
            <TableHead scope="col" className="text-end"><span className="sr-only">الإجراءات</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const href = `/packages/${encodeURIComponent(String(item.id))}`;
            const PackageIcon = packageIcons[item.code] ?? Package;

            return (
              <TableRow key={String(item.id)} className="h-16">
                <TableCell className="px-4">
                  <Link to={href} className="flex items-center gap-3 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <PackageIcon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold hover:text-primary">{item.nameAr}</span>
                      <span className="block truncate font-mono text-xs text-muted-foreground" dir="ltr">{item.code}</span>
                    </span>
                  </Link>
                </TableCell>
                <TableCell className="px-4"><span className="block truncate">{categoryLabel(item.propertyCategory)}</span></TableCell>
                <TableCell className="px-4 text-center tabular-nums">{item.displayOrder.toLocaleString("ar-u-nu-latn")}</TableCell>
                <TableCell className="px-4">
                  <StatusBadge
                    label={item.isActive ? "نشطة" : "غير نشطة"}
                    tone={item.isActive ? "success" : "muted"}
                  />
                </TableCell>
                <TableCell className="px-4 text-end">
                  <RowActionsMenu label={`إجراءات ${item.nameAr}`}>
                    <DropdownMenuItem asChild><Link to={href}><Eye />عرض التفاصيل والمكوّنات</Link></DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => onEdit(item)}><Pencil />تعديل</DropdownMenuItem>
                    <DropdownMenuItem variant={item.isActive ? "destructive" : "default"} onSelect={() => onToggle(item)}>
                      {item.isActive ? <PowerOff /> : <Power />}
                      {item.isActive ? "تعطيل" : "تفعيل"}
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
