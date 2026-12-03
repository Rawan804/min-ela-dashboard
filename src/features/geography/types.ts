/**
 * Geography types, aligned with Naqlah_Sahlah_API_Specification_v1 (M04, ADM-008..016).
 *
 * Ids: governorate and delivery zone are INTEGER (number), area is BIGINT (string).
 * The spec does NOT define the response DTOs of Governorate / Zone / Area, only their
 * inputs. The fields below are the ones those inputs imply; `api/areas.ts` normalizes
 * the Area response in ONE place (`toArea`) so a different server shape is a small fix.
 */

export type Governorate = {
  id: number;
  code: string;
  name: string;
  isActive: boolean;
};

export type DeliveryZone = {
  id: number;
  name: string;
  /** Orders can be delivered to the areas of this zone. */
  isServiceable: boolean;
};

export type Area = {
  /** BIGINT serialized as a string. */
  id: string;
  name: string;
  governorateId: number;
  deliveryZoneId: number | null;
  googlePlaceId: string | null;
  /** Names are filled only when the server sends them nested; otherwise the UI looks them up. */
  governorateName?: string;
  deliveryZoneName?: string | null;
  /**
   * Computed by the backend, read-only, never sent. NOT listed in the spec: `null` when the
   * server does not return it (the UI then shows "—").
   */
  isCovered: boolean | null;
};

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };
export type Paginated<T> = { data: T[]; meta: PageMeta };

/** `page` starts at 1. `limit` defaults to 20 and is capped at 100 by the server. */
export type GovernorateListQuery = { isActive?: boolean; page?: number; limit?: number };
export type ZoneListQuery = { isServiceable?: boolean; page?: number; limit?: number };
export type AreaListQuery = {
  governorateId?: number;
  zoneId?: number;
  search?: string;
  page?: number;
  limit?: number;
};

/** The UI only toggles `isActive`. The API also accepts `name`. */
export type UpdateGovernorateRequest = { name?: string; isActive?: boolean };

export type CreateZoneRequest = { name: string; isServiceable?: boolean };
export type UpdateZoneRequest = { name?: string; isServiceable?: boolean };

export type CreateAreaRequest = {
  name: string;
  governorateId: number;
  deliveryZoneId?: number;
  googlePlaceId?: string;
};

/** The governorate cannot change after creation. `null` clears the link / place id. */
export type UpdateAreaRequest = {
  name?: string;
  deliveryZoneId?: number | null;
  googlePlaceId?: string | null;
};
