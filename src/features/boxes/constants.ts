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
