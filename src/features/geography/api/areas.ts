import { getList, patchOne, postOne } from "./http";
import type {
  Area,
  AreaListQuery,
  CreateAreaRequest,
  Paginated,
  UpdateAreaRequest,
} from "../types";

/**
 * The Area response DTO is not defined in the spec. This accepts both a flat shape
 * (`governorateId`, `deliveryZoneId`) and a nested one (`governorate: {id, name}`,
 * `deliveryZone: {id, name}`). If the real shape differs, fix it here only.
 */
type RawRef = { id: number | string; name?: string } | null;
type RawArea = {
  id: number | string;
  name: string;
  governorateId?: number | string;
  governorate?: RawRef;
  deliveryZoneId?: number | string | null;
  zoneId?: number | string | null;
  deliveryZone?: RawRef;
  googlePlaceId?: string | null;
  isCovered?: boolean;
};

const toNumber = (value: number | string | null | undefined) =>
  value === null || value === undefined || value === "" ? null : Number(value);

export function toArea(raw: RawArea): Area {
  const governorateId = toNumber(raw.governorateId ?? raw.governorate?.id);
  const deliveryZoneId = toNumber(raw.deliveryZoneId ?? raw.zoneId ?? raw.deliveryZone?.id);
  return {
    id: String(raw.id),
    name: raw.name,
    governorateId: governorateId ?? 0,
    deliveryZoneId,
    googlePlaceId: raw.googlePlaceId ?? null,
    governorateName: raw.governorate?.name,
    deliveryZoneName: raw.deliveryZone?.name ?? null,
    isCovered: typeof raw.isCovered === "boolean" ? raw.isCovered : null,
  };
}

export const areasApi = {
  /** ADM-014 */
  async list(params: AreaListQuery = {}): Promise<Paginated<Area>> {
    const result = await getList<RawArea>("/admin/areas", params);
    return { data: result.data.map(toArea), meta: result.meta };
  },

  /** ADM-015 */
  async create(input: CreateAreaRequest, idempotencyKey: string): Promise<Area> {
    return toArea(await postOne<RawArea>("/admin/areas", input, idempotencyKey));
  },

  /** ADM-016. Send only the fields that changed. `isCovered` is never sent. */
  async update(areaId: string, input: UpdateAreaRequest): Promise<Area> {
    return toArea(await patchOne<RawArea>(`/admin/areas/${encodeURIComponent(areaId)}`, input));
  },
};
