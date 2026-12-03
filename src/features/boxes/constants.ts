import type { Box } from "@/shared/types";

export type BoxStatus = Box["status"];

export const PAGE_SIZE = 20;
export const MAX_BATCH_QUANTITY = 1000;

export const BOX_STATUSES: BoxStatus[] = [
  "AVAILABLE",
  "ASSIGNED",
  "DELIVERED",
  "PENDING_INSPECTION",
  "MISSING",
  "DAMAGED",
  "UNDER_MAINTENANCE",
  "RETIRED",
];

export const boxStatusLabels: Record<BoxStatus, string> = {
  AVAILABLE: "متاح",
  ASSIGNED: "مخصّص",
  DELIVERED: "تم التسليم",
  PENDING_INSPECTION: "بانتظار الفحص",
  MISSING: "مفقود",
  DAMAGED: "تالف",
  UNDER_MAINTENANCE: "قيد الصيانة",
  RETIRED: "خارج الخدمة",
};

export const boxStatusClasses: Record<BoxStatus, string> = {
  AVAILABLE: "border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400",
  ASSIGNED: "border-sky-600/30 bg-sky-600/10 text-sky-700 dark:text-sky-400",
  DELIVERED: "border-indigo-600/30 bg-indigo-600/10 text-indigo-700 dark:text-indigo-400",
  PENDING_INSPECTION: "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  MISSING: "border-orange-600/30 bg-orange-500/10 text-orange-700 dark:text-orange-400",
  DAMAGED: "border-red-600/30 bg-red-600/10 text-red-700 dark:text-red-400",
  UNDER_MAINTENANCE: "border-violet-600/30 bg-violet-600/10 text-violet-700 dark:text-violet-400",
  RETIRED: "border-zinc-500/30 bg-zinc-500/10 text-zinc-600 dark:text-zinc-400",
};

export const isBoxStatus = (value: string | null): value is BoxStatus =>
  value !== null && (BOX_STATUSES as string[]).includes(value);

export const dateFormatter = new Intl.DateTimeFormat("ar-u-nu-latn", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export const dateTimeFormatter = new Intl.DateTimeFormat("ar-u-nu-latn", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
