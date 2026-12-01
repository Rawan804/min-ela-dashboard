import type { OrderStatus } from "../api/overview.types";

/** Arabic display labels for order_status_enum values (UI text only; enum values are the contract). */
export const STATUS_LABEL: Record<OrderStatus, string> = {
  DRAFT: "مسودة",
  AWAITING_INSPECTION: "بانتظار المعاينة",
  AWAITING_APPROVAL: "بانتظار الموافقة",
  CONFIRMED: "مؤكد",
  SCHEDULED: "مجدول",
  IN_PROGRESS: "قيد التنفيذ",
  RETURN_INSPECTION: "فحص الإرجاع",
  COMPLETED: "مكتمل",
  CLOSED: "مغلق",
  CANCELLED: "ملغى",
};

/** Chart colour = stage group, derived from the enum names only. */
export type StatusGroup = "waiting" | "inflight" | "done" | "inactive";

export const STATUS_GROUP: Record<OrderStatus, StatusGroup> = {
  DRAFT: "inactive",
  AWAITING_INSPECTION: "waiting",
  AWAITING_APPROVAL: "waiting",
  CONFIRMED: "inflight",
  SCHEDULED: "inflight",
  IN_PROGRESS: "inflight",
  RETURN_INSPECTION: "waiting",
  COMPLETED: "done",
  CLOSED: "done",
  CANCELLED: "inactive",
};

export const GROUP_META: Record<StatusGroup, { label: string; color: string }> = {
  waiting: { label: "بانتظار إجراء", color: "var(--chart-2)" },
  inflight: { label: "مؤكدة وقيد التنفيذ", color: "var(--chart-1)" },
  done: { label: "منتهية", color: "var(--chart-3)" },
  inactive: { label: "مسودة وملغاة", color: "var(--chart-5)" },
};
