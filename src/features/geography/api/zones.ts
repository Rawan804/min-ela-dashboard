import { getList, patchOne, postOne } from "./http";
import type {
  CreateZoneRequest,
  DeliveryZone,
  Paginated,
  UpdateZoneRequest,
  ZoneListQuery,
} from "../types";

export const zonesApi = {
  /** ADM-011 */
  list: (params: ZoneListQuery = {}): Promise<Paginated<DeliveryZone>> =>
    getList<DeliveryZone>("/admin/delivery-zones", params),

  /** ADM-012. The key stops a double click from creating two zones. */
  create: (input: CreateZoneRequest, idempotencyKey: string): Promise<DeliveryZone> =>
    postOne<DeliveryZone>("/admin/delivery-zones", input, idempotencyKey),

  /** ADM-013. The change applies to new orders only; existing agreements stay as they are. */
  update: (zoneId: number, input: UpdateZoneRequest): Promise<DeliveryZone> =>
    patchOne<DeliveryZone>(`/admin/delivery-zones/${zoneId}`, input),
};
