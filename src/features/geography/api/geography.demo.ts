import { GeographyNotFoundError, GeographyRuleError } from "../errors";
import type {
  Area,
  AreaListQuery,
  CreateAreaRequest,
  CreateZoneRequest,
  DeliveryZone,
  Governorate,
  GovernorateListQuery,
  Paginated,
  UpdateAreaRequest,
  UpdateGovernorateRequest,
  UpdateZoneRequest,
  ZoneListQuery,
} from "../types";

/**
 * Mock data layer. Same method names and results as `governoratesApi`, `zonesApi`
 * and `areasApi` (already unwrapped from the `{ data, meta }` envelope), so switching
 * to the real backend is three lines in hooks/useGeography.ts.
 */

const wait = () => new Promise((resolve) => setTimeout(resolve, 180));
const normalize = (value: string) => value.trim().toLowerCase();

function paginate<T>(rows: T[], page = 1, limit = 20): Paginated<T> {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(100, Math.max(1, limit));
  return {
    data: rows.slice((safePage - 1) * safeLimit, safePage * safeLimit),
    meta: {
      page: safePage,
      limit: safeLimit,
      total: rows.length,
      totalPages: Math.ceil(rows.length / safeLimit),
    },
  };
}

// ---------------------------------------------------------------- governorates

const seedGovernorates: [string, string, boolean][] = [
  ["DM", "دمشق", true],
  ["RD", "ريف دمشق", true],
  ["AL", "حلب", true],
  ["HM", "حمص", true],
  ["HA", "حماة", false],
  ["LA", "اللاذقية", true],
  ["TA", "طرطوس", true],
  ["ID", "إدلب", false],
  ["HS", "الحسكة", false],
  ["DZ", "دير الزور", false],
  ["RQ", "الرقة", false],
  ["DA", "درعا", false],
  ["SW", "السويداء", false],
  ["QU", "القنيطرة", false],
];

let governorates: Governorate[] = seedGovernorates.map(([code, name, isActive], index) => ({
  id: index + 1,
  code,
  name,
  isActive,
}));

// ----------------------------------------------------------------------- zones

let zones: DeliveryZone[] = [
  { id: 1, name: "دمشق الكبرى", isServiceable: true },
  { id: 2, name: "الساحل", isServiceable: true },
  { id: 3, name: "الشمال", isServiceable: false },
  { id: 4, name: "الوسط", isServiceable: true },
];

// ----------------------------------------------------------------------- areas

type StoredArea = {
  id: string;
  name: string;
  governorateId: number;
  deliveryZoneId: number | null;
  googlePlaceId: string | null;
};

const seedAreas: Record<number, { zone: number | null; names: string[] }> = {
  1: {
    zone: 1,
    names: ["المزة", "المالكي", "كفرسوسة", "الميدان", "باب توما", "القصاع", "المهاجرين", "ركن الدين", "برزة", "أبو رمانة"],
  },
  2: { zone: 1, names: ["جرمانا", "دوما", "داريا", "صحنايا", "قدسيا", "التل"] },
  3: { zone: 3, names: ["الفرقان", "الجميلية", "الشهباء", "سيف الدولة", "الأشرفية"] },
  4: { zone: 4, names: ["الوعر", "الإنشاءات", "الحمرا", "الخالدية", "عكرمة"] },
  6: { zone: 2, names: ["الزراعة", "الصليبة", "الرمل الشمالي", "المشروع السابع"] },
  7: { zone: null, names: ["كورنيش طرطوس", "الحميدية", "الوحدة"] },
};

let counter = 0;
let areas: StoredArea[] = Object.entries(seedAreas).flatMap(([governorateId, { zone, names }]) =>
  names.map((name) => {
    counter += 1;
    return {
      // BIGINT ids are strings, like the real API.
      id: String(1000 + counter),
      name,
      governorateId: Number(governorateId),
      deliveryZoneId: zone,
      googlePlaceId: counter % 3 === 0 ? `ChIJdemo${String(counter).padStart(6, "0")}xyz` : null,
    };
  }),
);

/** The demo imitates the backend: isCovered is computed here, the UI never sends it. */
function toArea(stored: StoredArea): Area {
  const zone = zones.find((item) => item.id === stored.deliveryZoneId) ?? null;
  const governorate = governorates.find((item) => item.id === stored.governorateId)!;
  return {
    ...stored,
    isCovered: Boolean(zone?.isServiceable) && governorate.isActive,
  };
}

const createdZones = new Map<string, DeliveryZone>();
const createdAreas = new Map<string, StoredArea>();

export const demoGovernoratesApi = {
  async list(params: GovernorateListQuery = {}): Promise<Paginated<Governorate>> {
    await wait();
    const rows = governorates
      .filter((item) => params.isActive === undefined || item.isActive === params.isActive)
      .map((item) => ({ ...item }));
    return paginate(rows, params.page, params.limit);
  },

  async update(id: number, input: UpdateGovernorateRequest): Promise<Governorate> {
    await wait();
    const current = governorates.find((item) => item.id === id);
    if (!current) throw new GeographyNotFoundError();
    const updated: Governorate = {
      ...current,
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    };
    governorates = governorates.map((item) => (item.id === id ? updated : item));
    return { ...updated };
  },
};

export const demoZonesApi = {
  async list(params: ZoneListQuery = {}): Promise<Paginated<DeliveryZone>> {
    await wait();
    const rows = zones
      .filter((item) => params.isServiceable === undefined || item.isServiceable === params.isServiceable)
      .sort((a, b) => b.id - a.id)
      .map((item) => ({ ...item }));
    return paginate(rows, params.page, params.limit);
  },

  async create(input: CreateZoneRequest, idempotencyKey: string): Promise<DeliveryZone> {
    await wait();
    const previous = createdZones.get(idempotencyKey);
    if (previous) return { ...previous };
    if (zones.some((item) => normalize(item.name) === normalize(input.name))) {
      throw new GeographyRuleError("اسم منطقة التوصيل مستخدم.");
    }
    const zone: DeliveryZone = {
      id: Math.max(0, ...zones.map((item) => item.id)) + 1,
      name: input.name.trim(),
      isServiceable: input.isServiceable ?? false,
    };
    zones = [...zones, zone];
    createdZones.set(idempotencyKey, zone);
    return { ...zone };
  },

  async update(id: number, input: UpdateZoneRequest): Promise<DeliveryZone> {
    await wait();
    const current = zones.find((item) => item.id === id);
    if (!current) throw new GeographyNotFoundError();
    if (
      input.name !== undefined &&
      zones.some((item) => item.id !== id && normalize(item.name) === normalize(input.name!))
    ) {
      throw new GeographyRuleError("اسم منطقة التوصيل مستخدم.");
    }
    const updated: DeliveryZone = {
      ...current,
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.isServiceable !== undefined ? { isServiceable: input.isServiceable } : {}),
    };
    zones = zones.map((item) => (item.id === id ? updated : item));
    return { ...updated };
  },
};

function assertAreaRules(
  values: { name?: string; governorateId: number; deliveryZoneId?: number | null; googlePlaceId?: string | null },
  ignoreId?: string,
) {
  if (
    values.name !== undefined &&
    areas.some(
      (item) =>
        item.id !== ignoreId &&
        item.governorateId === values.governorateId &&
        normalize(item.name) === normalize(values.name!),
    )
  ) {
    throw new GeographyRuleError("يوجد حي بنفس الاسم في هذه المحافظة.");
  }
  if (values.deliveryZoneId && !zones.some((item) => item.id === values.deliveryZoneId)) {
    throw new GeographyRuleError("منطقة التوصيل غير موجودة.", 422);
  }
  if (
    values.googlePlaceId &&
    areas.some((item) => item.id !== ignoreId && item.googlePlaceId === values.googlePlaceId)
  ) {
    throw new GeographyRuleError("معرّف Google Place مستخدم لحي آخر.");
  }
}

export const demoAreasApi = {
  async list(params: AreaListQuery = {}): Promise<Paginated<Area>> {
    await wait();
    const search = normalize(params.search ?? "");
    const rows = areas
      .filter((item) => !params.governorateId || item.governorateId === params.governorateId)
      .filter((item) => !params.zoneId || item.deliveryZoneId === params.zoneId)
      .filter((item) => !search || normalize(item.name).includes(search))
      .sort((a, b) => Number(b.id) - Number(a.id))
      .map(toArea);
    return paginate(rows, params.page, params.limit);
  },

  async create(input: CreateAreaRequest, idempotencyKey: string): Promise<Area> {
    await wait();
    const previous = createdAreas.get(idempotencyKey);
    if (previous) return toArea(previous);
    if (!governorates.some((item) => item.id === input.governorateId)) {
      throw new GeographyRuleError("المحافظة غير موجودة.", 422);
    }
    assertAreaRules(input);
    const stored: StoredArea = {
      id: String(Math.max(1000, ...areas.map((item) => Number(item.id))) + 1),
      name: input.name.trim(),
      governorateId: input.governorateId,
      deliveryZoneId: input.deliveryZoneId ?? null,
      googlePlaceId: input.googlePlaceId ?? null,
    };
    areas = [stored, ...areas];
    createdAreas.set(idempotencyKey, stored);
    return toArea(stored);
  },

  async update(id: string, input: UpdateAreaRequest): Promise<Area> {
    await wait();
    const current = areas.find((item) => item.id === id);
    if (!current) throw new GeographyNotFoundError();
    assertAreaRules({ ...input, governorateId: current.governorateId }, id);
    const updated: StoredArea = {
      ...current,
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.deliveryZoneId !== undefined ? { deliveryZoneId: input.deliveryZoneId } : {}),
      ...(input.googlePlaceId !== undefined ? { googlePlaceId: input.googlePlaceId } : {}),
    };
    areas = areas.map((item) => (item.id === id ? updated : item));
    return toArea(updated);
  },
};
