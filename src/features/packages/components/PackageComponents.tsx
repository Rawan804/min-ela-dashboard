import { Boxes, CalendarDays, Check, ClipboardCheck, Hammer, Package, Route, Sofa, Wrench, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PackageDto } from "../api/packages.types";
import { cn } from "cn";

/**
 * How a package's components are represented (spec §10.1 PackagePatch): four service-component flags
 * (packing / disassembly / assembly / arrangement), three allowances (boxes / trips / rental days)
 * and `inspectionRequired`. The spec does NOT link these flags to the `service-components` dictionary
 * (no ids/codes on the package), so the labels here are fixed UI text, not dictionary lookups, and
 * there are no per-component images.
 */
const FLAGS: Array<{ key: "includesPacking" | "includesDisassembly" | "includesAssembly" | "includesArrangement"; label: string; hint: string; icon: LucideIcon }> = [
  { key: "includesPacking", label: "التغليف", hint: "تغليف الأغراض بواسطة الشركة", icon: Package },
  { key: "includesDisassembly", label: "فك الأثاث", hint: "فك القطع قبل النقل", icon: Wrench },
  { key: "includesAssembly", label: "تركيب الأثاث", hint: "إعادة التركيب في العنوان الجديد", icon: Hammer },
  { key: "includesArrangement", label: "الترتيب", hint: "ترتيب الأغراض في العنوان الجديد", icon: Sofa },
];

const n = (v: number | null | undefined) => (v == null ? "—" : v.toLocaleString("ar-u-nu-latn"));

export function PackageComponents({ item }: { item: PackageDto }) {
  const allowances: Array<{ label: string; value: number | null | undefined; icon: LucideIcon }> = [
    { label: "صناديق", value: item.includedBoxes, icon: Boxes },
    { label: "رحلات", value: item.includedTrips, icon: Route },
    { label: "أيام تأجير", value: item.includedRentalDays, icon: CalendarDays },
  ];
  return (
    <div className="space-y-6">
      <section aria-labelledby="pkg-services-title" className="space-y-3">
        <h3 id="pkg-services-title" className="text-sm font-semibold">الخدمات المشمولة</h3>
        <ul className="grid gap-3 sm:grid-cols-2">
          {FLAGS.map(({ key, label, hint, icon: Icon }) => {
            const on = Boolean(item[key]);
            return (
              <li key={key} className={cn("flex items-center gap-3 rounded-xl border p-3", on ? "border-emerald-500/30 bg-emerald-500/5" : "border-dashed text-muted-foreground")}>
                <span aria-hidden="true" className={cn("grid size-10 shrink-0 place-items-center rounded-lg", on ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-muted")}><Icon className="size-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{label}</span>
                  <span className="block truncate text-xs text-muted-foreground">{hint}</span>
                </span>
                <span className="flex items-center gap-1 text-xs font-medium">
                  {on ? <Check aria-hidden="true" className="size-4" /> : <X aria-hidden="true" className="size-4" />}
                  {on ? "مشمول" : "غير مشمول"}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="pkg-allowances-title" className="space-y-3">
        <h3 id="pkg-allowances-title" className="text-sm font-semibold">الكميات المشمولة</h3>
        <ul className="grid gap-3 sm:grid-cols-3">
          {allowances.map(({ label, value, icon: Icon }) => (
            <li key={label} className="flex items-center gap-3 rounded-xl border p-3">
              <Icon aria-hidden="true" className="size-5 text-muted-foreground" />
              <span className="text-xl font-semibold tabular-nums">{n(value)}</span>
              <span className="text-sm text-muted-foreground">{label}</span>
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <ClipboardCheck aria-hidden="true" className="size-4" />
          {item.inspectionRequired ? "تتطلب هذه الباقة معاينة قبل التأكيد." : "لا تتطلب هذه الباقة معاينة."}
        </p>
      </section>
    </div>
  );
}
