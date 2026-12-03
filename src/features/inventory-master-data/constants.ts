import type { BoxStatus, ReasonType } from "./types";

export const PAGE_SIZE = 20;
export const ALL_LIMIT = 100;

export const CODE_MAX_LENGTH = 40;
export const NAME_MAX_LENGTH = 100;
export const ADDRESS_MAX_LENGTH = 255;
export const REASON_MAX_LENGTH = 500;
export const CODE_PATTERN = /^[A-Z0-9_-]{2,40}$/;

export type InventoryTab = "warehouses" | "reasons";

export const INVENTORY_TABS: { value: InventoryTab; label: string }[] = [
  { value: "warehouses", label: "المستودعات" },
  { value: "reasons", label: "أسباب التلف والفقدان" },
];

export const REASON_TYPE_LABELS: Record<ReasonType, string> = {
  DAMAGE: "تلف",
  LOSS: "فقدان",
};

/** Order = life cycle of a box. `color` is used by the summary bar and legend. */
export const BOX_STATUSES: { value: BoxStatus; label: string; color: string }[] = [
  { value: "AVAILABLE", label: "متاح", color: "bg-emerald-500" },
  { value: "ASSIGNED", label: "مخصّص لطلب", color: "bg-sky-500" },
  { value: "DELIVERED", label: "عند العميل", color: "bg-indigo-500" },
  { value: "PENDING_INSPECTION", label: "بانتظار الفحص", color: "bg-amber-500" },
  { value: "UNDER_MAINTENANCE", label: "قيد الصيانة", color: "bg-orange-500" },
  { value: "DAMAGED", label: "تالف", color: "bg-red-500" },
  { value: "MISSING", label: "مفقود", color: "bg-fuchsia-500" },
  { value: "RETIRED", label: "خارج الخدمة", color: "bg-slate-400" },
];
