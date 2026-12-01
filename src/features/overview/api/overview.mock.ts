/**
 * MOCK DATA SOURCE — development only (VITE_OVERVIEW_DATA_SOURCE, default "mock").
 * A small in-memory list of orders; counts are computed by filtering it, exactly like the real
 * endpoint's `meta.total`. Sample values only — not business data.
 */
import type { BoxStatus, OrderCountFilter, OrderStatus, OverviewRepository, StaffRole, UserStatus } from "./overview.types";

// serviceId → status → how many sample orders
const sample: Record<number, Partial<Record<OrderStatus, number>>> = {
  1: { DRAFT: 3, AWAITING_APPROVAL: 2, CONFIRMED: 4, SCHEDULED: 3, IN_PROGRESS: 2, RETURN_INSPECTION: 1, COMPLETED: 9, CLOSED: 14, CANCELLED: 2 },
  2: { DRAFT: 2, AWAITING_INSPECTION: 1, AWAITING_APPROVAL: 3, CONFIRMED: 2, SCHEDULED: 2, IN_PROGRESS: 3, COMPLETED: 6, CLOSED: 10, CANCELLED: 1 },
  3: { DRAFT: 1, AWAITING_INSPECTION: 3, AWAITING_APPROVAL: 1, SCHEDULED: 2, IN_PROGRESS: 1, COMPLETED: 4, CLOSED: 7, CANCELLED: 2 },
  4: { AWAITING_INSPECTION: 2, CONFIRMED: 1, SCHEDULED: 1, COMPLETED: 2, CLOSED: 3 },
};

const orders = Object.entries(sample).flatMap(([serviceId, byStatus]) =>
  Object.entries(byStatus).flatMap(([status, n]) =>
    Array.from({ length: n as number }, () => ({ serviceId: Number(serviceId), status: status as OrderStatus })),
  ),
);

const boxCounts: Record<BoxStatus, number> = { AVAILABLE: 42, ASSIGNED: 18, DELIVERED: 25, PENDING_INSPECTION: 6, DAMAGED: 3, UNDER_MAINTENANCE: 4, MISSING: 2, RETIRED: 5 };
const staff: Array<{ role: StaffRole; status: UserStatus }> = [
  { role: "ADMIN", status: "ACTIVE" }, { role: "ADMIN", status: "ACTIVE" },
  ...Array.from({ length: 4 }, () => ({ role: "INVENTORY" as const, status: "ACTIVE" as const })),
  ...Array.from({ length: 5 }, () => ({ role: "OPERATIONS" as const, status: "ACTIVE" as const })),
  ...Array.from({ length: 8 }, () => ({ role: "FIELD_TEAM_LEADER" as const, status: "ACTIVE" as const })),
  { role: "OPERATIONS", status: "SUSPENDED" },
];
const stamp = (n: number) => new Date(Date.UTC(2026, 10, 30, 12) - n * 3_600_000 * 5).toISOString();
const wait = () => new Promise((resolve) => setTimeout(resolve, 300));

export const mockOverviewApi: OverviewRepository = {
  async listOrders({ status, limit }) {
    await wait();
    const all = orders.map((o, i) => ({ o, i })).filter(({ o }) => o.status === status);
    return {
      total: all.length,
      items: all.slice(0, limit).map(({ i }, k) => ({ id: String(1000 + i), orderNumber: `ORD-${String(1000 + i).padStart(6, "0")}`, status, updatedAt: stamp(k + i % 3) })),
    };
  },
  async countOrders(filter: OrderCountFilter = {}) {
    await wait();
    return orders.filter(
      (o) =>
        (filter.status === undefined || o.status === filter.status) &&
        (filter.serviceId === undefined || String(o.serviceId) === String(filter.serviceId)),
    ).length;
  },
  async countBoxes(filter = {}) {
    await wait();
    return filter.status ? boxCounts[filter.status] : Object.values(boxCounts).reduce((a, b) => a + b, 0);
  },
  async countUsers(filter) {
    await wait();
    return staff.filter((u) => u.role === filter.role && (filter.status === undefined || u.status === filter.status)).length;
  },
};
