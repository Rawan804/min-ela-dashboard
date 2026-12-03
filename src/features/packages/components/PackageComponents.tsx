
import {
  Boxes,
  CalendarDays,
  Check,
  ClipboardCheck,
  Hammer,
  Package,
  Route,
  Sofa,
  Wrench,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PackageDto } from "../api/packages.types";
import { cn } from "cn";

const SERVICES: Array<{
  key:
    | "includesPacking"
    | "includesDisassembly"
    | "includesAssembly"
    | "includesArrangement";
  label: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    key: "includesPacking",
    label: "التغليف",
    description: "تغليف الأغراض وحمايتها قبل النقل",
    icon: Package,
  },
  {
    key: "includesDisassembly",
    label: "فك الأثاث",
    description: "فك قطع الأثاث وتجهيزها للنقل",
    icon: Wrench,
  },
  {
    key: "includesAssembly",
    label: "تركيب الأثاث",
    description: "إعادة تركيب الأثاث في الموقع الجديد",
    icon: Hammer,
  },
  {
    key: "includesArrangement",
    label: "الترتيب",
    description: "ترتيب الأغراض في العنوان الجديد",
    icon: Sofa,
  },
];

const formatNumber = (value: number | null | undefined) =>
  value == null ? "—" : value.toLocaleString("ar-u-nu-latn");

function ServiceItem({
  label,
  description,
  icon: Icon,
  included,
}: {
  label: string;
  description: string;
  icon: LucideIcon;
  included: boolean;
}) {
  return (
    <li
      className={cn(
        "group flex min-w-0 items-center gap-3 rounded-xl border p-3.5 transition-colors",
        included
          ? "border-primary/15 bg-primary/[0.035] hover:bg-primary/[0.07]"
          : "border-border/70 bg-muted/20",
      )}
    >
      <span
        className={cn(
          "grid size-11 shrink-0 place-items-center rounded-xl transition-colors",
          included
            ? "bg-primary/10 text-primary"
            : "bg-muted text-muted-foreground",
        )}
      >
        <Icon className="size-5" strokeWidth={1.8} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-foreground">
          {label}
        </span>
        <span className="mt-1 block text-xs leading-5 text-muted-foreground">
          {description}
        </span>
      </span>

      <span
        className={cn(
          "flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
          included
            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
            : "bg-muted text-muted-foreground",
        )}
      >
        {included ? (
          <Check className="size-3.5" />
        ) : (
          <X className="size-3.5" />
        )}
        {included ? "مشمول" : "غير مشمول"}
      </span>
    </li>
  );
}

function AllowanceItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number | null | undefined;
  icon: LucideIcon;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl bg-muted/40 px-4 py-3.5">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-background text-primary shadow-sm ring-1 ring-border/60">
        <Icon className="size-5" strokeWidth={1.8} />
      </span>

      <div className="min-w-0">
        <p className="text-xl font-bold tabular-nums text-foreground">
          {formatNumber(value)}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {label}
        </p>
      </div>
    </div>
  );
}

export function PackageComponents({ item }: { item: PackageDto }) {
  const includedCount = SERVICES.filter(({ key }) => Boolean(item[key])).length;

  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
            <ClipboardCheck className="size-5" />
          </span>

          <div>
            <h3 className="text-base font-bold text-foreground">
              مكونات الباقة
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              تفاصيل الخدمات والكميات التي تتضمنها هذه الباقة
            </p>
          </div>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
          <span className="size-1.5 rounded-full bg-primary" />
          {includedCount} من {SERVICES.length} خدمات مشمولة
        </span>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        {/* Services */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-bold text-foreground">
              الخدمات
            </h4>
            <span className="text-xs text-muted-foreground">
              حالة كل خدمة ضمن الباقة
            </span>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {SERVICES.map(({ key, ...service }) => (
              <ServiceItem
                key={key}
                {...service}
                included={Boolean(item[key])}
              />
            ))}
          </ul>
        </section>

        {/* Allowances */}
        <section className="border-t border-border/70 pt-5">
          <div className="mb-3">
            <h4 className="text-sm font-bold text-foreground">
              الكميات المشمولة
            </h4>
            <p className="mt-1 text-xs text-muted-foreground">
              الحدود والكميات المحددة ضمن الباقة
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <AllowanceItem
              label="الصناديق المشمولة"
              value={item.includedBoxes}
              icon={Boxes}
            />
            <AllowanceItem
              label="رحلات النقل"
              value={item.includedTrips}
              icon={Route}
            />
            <AllowanceItem
              label="أيام التأجير"
              value={item.includedRentalDays}
              icon={CalendarDays}
            />
          </div>
        </section>

        {/* Inspection */}
        <div
          className={cn(
            "flex items-start gap-3 rounded-xl border px-4 py-3.5",
            item.inspectionRequired
              ? "border-amber-500/20 bg-amber-500/[0.06]"
              : "border-border/70 bg-muted/20",
          )}
        >
          <ClipboardCheck
            className={cn(
              "mt-0.5 size-5 shrink-0",
              item.inspectionRequired
                ? "text-amber-600 dark:text-amber-400"
                : "text-muted-foreground",
            )}
          />

          <div>
            <p className="text-sm font-semibold text-foreground">
              المعاينة المسبقة
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {item.inspectionRequired
                ? "تتطلب هذه الباقة إجراء معاينة قبل تأكيد الطلب."
                : "لا تتطلب هذه الباقة إجراء معاينة مسبقة."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
