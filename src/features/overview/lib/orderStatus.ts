import type { OrderStaffSummary, OrderStatus } from "../api/overview.types";
import type { EntityId } from "@/shared/api";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  DRAFT: "مسودة",
  AWAITING_INSPECTION: "بانتظار المعاينة",
  AWAITING_APPROVAL: "بانتظار الموافقة",
  CONFIRMED: "مؤكّد",
  SCHEDULED: "مجدول",
  IN_PROGRESS: "قيد التنفيذ",
  RETURN_INSPECTION: "فحص الإرجاع",
  COMPLETED: "مكتمل",
  CLOSED: "مغلق",
  CANCELLED: "ملغى",
};

/**
 * Chart colours per status. Brand tokens where one fits the meaning, fixed hues otherwise
 * (readable on both the cream and the navy theme). Colour is never the only cue: every chart pairs it with a label.
 */
export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  DRAFT: "#8A9AA8",
  AWAITING_INSPECTION: "#D6B98C",
  AWAITING_APPROVAL: "#E3A33B",
  CONFIRMED: "#76C9D5",
  SCHEDULED: "#4A90B8",
  IN_PROGRESS: "#E94F37",
  RETURN_INSPECTION: "#8E6BBF",
  COMPLETED: "#3E9B7A",
  CLOSED: "var(--chart-1)",
  CANCELLED: "#A0524A",
};

/** Statuses in which an order is waiting for a step before it can move on (surfaced in "needs follow-up"). */
export const ATTENTION_STATUSES = ["AWAITING_INSPECTION", "AWAITING_APPROVAL", "RETURN_INSPECTION"] as const satisfies readonly OrderStatus[];

export const statusLabel = (order: Pick<OrderStaffSummary, "status" | "displayStatus">) =>
  ORDER_STATUS_LABELS[order.status] ?? order.displayStatus ?? order.status;

/** `service` of an order may be a string, an object, or just an id (undocumented): resolve it to a readable name. */
export function orderServiceLabel(order: OrderStaffSummary, serviceNames: Map<string, string>): string {
  const service = order.service;
  if (typeof service === "string" && service) return serviceNames.get(service) ?? service;
  if (service && typeof service === "object") {
    if (service.nameAr) return service.nameAr;
    if (service.id !== undefined) return serviceNames.get(String(service.id)) ?? "—";
  }
  return "—";
}

export const serviceNameMap = (services: Array<{ id: EntityId; nameAr: string }>) =>
  new Map(services.map((s) => [String(s.id), s.nameAr]));
