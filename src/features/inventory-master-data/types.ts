/**
 * Inventory master data types.
 *
 * Warehouses follow Naqlah_Sahlah_API_Specification_v1 (M14, ADM-036..038).
 * Damage reasons are NOT in that spec: their shape below is an assumption.
 */

/** BIGINT ids are serialized as strings. */
export type Warehouse = {
  id: string;
  code: string;
  name: string;
  areaId: string;
  addressLine: string;
  latitude: number;
  longitude: number;
  isActive: boolean;
};

export type AreaRef = { id: string; name: string };

/** `box_status_enum` of the spec. */
export type BoxStatus =
  | "AVAILABLE"
  | "ASSIGNED"
  | "DELIVERED"
  | "PENDING_INSPECTION"
  | "DAMAGED"
  | "UNDER_MAINTENANCE"
  | "MISSING"
  | "RETIRED";

/** `StockView` (commitmentSummary is not used by this screen). */
export type StockView = {
  warehouseId: string;
  countsByStatus: Partial<Record<BoxStatus, number>>;
};

export type ReasonType = "DAMAGE" | "LOSS";

export type DamageReason = {
  id: string;
  code: string;
  name: string;
  type: ReasonType;
  isActive: boolean;
};

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };
export type Paginated<T> = { data: T[]; meta: PageMeta };

export type WarehouseListQuery = {
  isActive?: boolean;
  areaId?: string;
  page?: number;
  limit?: number;
};

export type CreateWarehouseRequest = {
  code: string;
  name: string;
  areaId: string;
  addressLine: string;
  latitude: number;
  longitude: number;
  isActive?: boolean;
};

/** `code` cannot change. `reason` is required by the server. */
export type UpdateWarehouseRequest = Partial<Omit<CreateWarehouseRequest, "code">> & {
  reason: string;
};

export type DamageReasonListQuery = {
  type?: ReasonType;
  isActive?: boolean;
  page?: number;
  limit?: number;
};

export type CreateDamageReasonRequest = {
  code: string;
  name: string;
  type: ReasonType;
  isActive?: boolean;
};

/** `code` and `type` stay fixed so old inspections keep their meaning. */
export type UpdateDamageReasonRequest = { name?: string; isActive?: boolean };
