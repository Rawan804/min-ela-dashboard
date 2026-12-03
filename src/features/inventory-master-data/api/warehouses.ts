import { getList, getOne, patchOne, postOne } from "./http";
import type {
  AreaRef,
  CreateWarehouseRequest,
  Paginated,
  StockView,
  UpdateWarehouseRequest,
  Warehouse,
  WarehouseListQuery,
} from "../types";

export const inventoryQueryKeys = {
  warehouses: ["inventory-master", "warehouses"] as const,
  stock: ["inventory-master", "stock"] as const,
  areas: ["inventory-master", "areas"] as const,
  reasons: ["inventory-master", "damage-reasons"] as const,
};

export const warehousesApi = {
  /** ADM-036 */
  list: (params: WarehouseListQuery = {}): Promise<Paginated<Warehouse>> =>
    getList<Warehouse>("/admin/warehouses", params),

  /** ADM-037 */
  create: (input: CreateWarehouseRequest, idempotencyKey: string): Promise<Warehouse> =>
    postOne<Warehouse>("/admin/warehouses", input, idempotencyKey),

  /** ADM-038. Also used to activate / deactivate (no deletion exists). */
  update: (id: string, input: UpdateWarehouseRequest): Promise<Warehouse> =>
    patchOne<Warehouse>(`/admin/warehouses/${encodeURIComponent(id)}`, input),

  /**
   * INV-002. In the spec this route belongs to the INVENTORY role: the backend has to
   * grant ADMIN read access or add an `/admin` equivalent.
   */
  stock: (warehouseId: string): Promise<StockView> =>
    getOne<StockView>("/inventory/stock", { warehouseId }),
};

export const areaRefsApi = {
  /** ADM-014, used for the area select and name lookup. */
  list: async (): Promise<AreaRef[]> => {
    const result = await getList<{ id: string | number; name: string }>("/admin/areas", {
      limit: 100,
    });
    return result.data.map((area) => ({ id: String(area.id), name: area.name }));
  },
};
