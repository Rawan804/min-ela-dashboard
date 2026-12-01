import { axiosClient } from "@/shared/api";
import type { ApiListEnvelope } from "@/shared/api";
import type { OrderCountFilter, OrderPage, OrderRow, OrderStatus, OverviewRepository } from "./overview.types";

export const overviewQueryKeys = {
  all: ["overview"] as const,
  orders: (filter: OrderCountFilter = {}) => [...overviewQueryKeys.all, "orders", filter] as const,
  attention: (status: string) => [...overviewQueryKeys.all, "attention", status] as const,
  boxes: (status?: string) => [...overviewQueryKeys.all, "boxes", status ?? "all"] as const,
  staff: (role: string, status?: string) => [...overviewQueryKeys.all, "staff", role, status ?? "any"] as const,
};

/** Every count is `meta.total` of a list requested with page=1&limit=1. */
async function total(path: string, params: Record<string, unknown>): Promise<number> {
  const response = await axiosClient.get<ApiListEnvelope<unknown>>(path, { params: { ...params, page: 1, limit: 1 } });
  const value = response.data.meta?.total;
  // Never fall back to a guessed number: a missing total is a contract violation.
  if (typeof value !== "number") throw new Error("استجابة الخادم لا تتضمن العدد الكلي (meta.total).");
  return value;
}

const asText = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");

function toRow(raw: unknown, status: OrderStatus): OrderRow {
  const r = (raw ?? {}) as Record<string, unknown>;
  const id = asText(r.id);
  return { id, orderNumber: asText(r.orderNumber) || id, status, updatedAt: asText(r.updatedAt) || null };
}

export const realOverviewApi: OverviewRepository = {
  async listOrders({ status, limit }): Promise<OrderPage> {
    const response = await axiosClient.get<ApiListEnvelope<unknown>>("/admin/orders", { params: { status, page: 1, limit } });
    const rows = response.data.data ?? [];
    const total = response.data.meta?.total;
    if (typeof total !== "number") throw new Error("استجابة الخادم لا تتضمن العدد الكلي (meta.total).");
    return { items: rows.map((r) => toRow(r, status)), total };
  },

  countOrders: (filter = {}) => total("/admin/orders", { status: filter.status, serviceId: filter.serviceId }),
  countBoxes: (filter = {}) => total("/inventory/boxes", { status: filter.status }),
  countUsers: (filter) => total("/admin/users", { role: filter.role, status: filter.status }),
};
