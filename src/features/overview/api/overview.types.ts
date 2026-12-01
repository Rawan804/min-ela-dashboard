/**
 * Overview data contract — API spec v1.1.
 *
 * Documented dashboard-relevant endpoints:
 *   GET /admin/orders?status&serviceId&warehouseId&from&to&page&limit   (ADM-049) → OrderStaffSummary[] + meta.total
 *   GET /admin/users?role&status&warehouseId&search&page&limit          (ADM-001) → UserSummary[] + meta.total
 *   GET /inventory/boxes?warehouseId&status&search&page&limit           (INV-003) → BoxSummary[] + meta.total
 *   GET /admin/dashboard/summary?from&to&warehouseId                    (ADM-051) → DashboardSummary (not used: no field list)
 *
 * `DashboardSummary`, `OrderStaffSummary`, `UserSummary` and `BoxSummary` have NO usable field list for
 * counting, so nothing is read from their bodies. Every number on the Overview is `meta.total` of a
 * documented list filtered by documented params (limit=1, so no rows are transferred).
 *
 * Open points (see report): INV-003 is guarded as "INVENTORY / WAREHOUSE scope" and "ADMIN ليس bypass"
 * (spec §9.4), so the admin account needs an inventory grant or the box widgets show a 403 error state;
 * ADM-001's `role` filter value (code vs id) is not specified — role CODES are sent.
 * `from`/`to` are not used: the spec doesn't say which timestamp they filter or the date format.
 */
import type { EntityId } from "@/shared/api";

/** order_status_enum (spec §11), in lifecycle order. */
export const ORDER_STATUSES = [
  "DRAFT",
  "AWAITING_INSPECTION",
  "AWAITING_APPROVAL",
  "CONFIRMED",
  "SCHEDULED",
  "IN_PROGRESS",
  "RETURN_INSPECTION",
  "COMPLETED",
  "CLOSED",
  "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** box_status_enum (spec §11). */
export const BOX_STATUSES = ["AVAILABLE", "ASSIGNED", "DELIVERED", "PENDING_INSPECTION", "DAMAGED", "UNDER_MAINTENANCE", "MISSING", "RETIRED"] as const;
export type BoxStatus = (typeof BOX_STATUSES)[number];

/** The four non-customer roles of the five fixed roles (spec §9.4 / ADM-003). Employee = account with one of these. */
export const STAFF_ROLES = ["ADMIN", "INVENTORY", "OPERATIONS", "FIELD_TEAM_LEADER"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

/** UserStatus (spec §11). */
export type UserStatus = "ACTIVE" | "SUSPENDED" | "DEACTIVATED";

export type OrderCountFilter = { status?: OrderStatus; serviceId?: EntityId };

/**
 * Row of the "important orders" table. `OrderStaffSummary` has no field list in the spec; the only documented
 * order summary is the customer `OrderSummary` (id, orderNumber, service, status, displayStatus, version, updatedAt)
 * and `OrderStaffDetail` is documented as "order detail + extras" (OrderDetail = summary + ...), so staff rows
 * are assumed to carry at least those fields. Only id / orderNumber / status / updatedAt are read, defensively.
 */
export type OrderRow = { id: string; orderNumber: string; status: OrderStatus; updatedAt: string | null };

export type OrderPage = { items: OrderRow[]; total: number };

export interface OverviewRepository {
  /** First `limit` orders with the status, plus the full count (ADM-049 rows + `meta.total`). */
  listOrders(filter: { status: OrderStatus; limit: number }): Promise<OrderPage>;
  /** Number of orders matching the filter (ADM-049 `meta.total`). */
  countOrders(filter?: OrderCountFilter): Promise<number>;
  /** Number of boxes with the given status (INV-003 `meta.total`). */
  countBoxes(filter?: { status?: BoxStatus }): Promise<number>;
  /** Number of accounts with the given role and status (ADM-001 `meta.total`). */
  countUsers(filter: { role: StaffRole; status?: UserStatus }): Promise<number>;
}
