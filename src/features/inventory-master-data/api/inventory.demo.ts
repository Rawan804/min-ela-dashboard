import { InventoryNotFoundError, InventoryRuleError } from "../errors";
import type { areaRefsApi, warehousesApi } from "./warehouses";
import type { damageReasonsApi } from "./damageReasons";
import type { AreaRef, DamageReason, Paginated, StockView, Warehouse } from "../types";

/** Mock data with the same signatures as the real API objects. */

const wait = () => new Promise((resolve) => setTimeout(resolve, 180));
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const nextId = (rows: { id: string }[]) => String(Math.max(0, ...rows.map((r) => Number(r.id))) + 1);

function paginate<T>(rows: T[], page = 1, limit = 20): Paginated<T> {
  return {
    data: rows.slice((page - 1) * limit, page * limit).map((row) => ({ ...row })),
    meta: { page, limit, total: rows.length, totalPages: Math.ceil(rows.length / limit) },
  };
}

/** Ids match the demo areas of the geography feature. */
const areas: AreaRef[] = [
  { id: "1001", name: "المزة" },
  { id: "1003", name: "كفرسوسة" },
  { id: "1011", name: "جرمانا" },
  { id: "1012", name: "دوما" },
  { id: "1017", name: "الفرقان" },
  { id: "1022", name: "الوعر" },
  { id: "1027", name: "الزراعة" },
];

let warehouses: Warehouse[] = [
  { id: "1", code: "WH-DM-01", name: "مستودع كفرسوسة المركزي", areaId: "1003", addressLine: "المنطقة الصناعية، خلف دوار كفرسوسة", latitude: 33.4952, longitude: 36.2713, isActive: true },
  { id: "2", code: "WH-DM-02", name: "مستودع جرمانا", areaId: "1011", addressLine: "طريق المطار، مفرق جرمانا", latitude: 33.4861, longitude: 36.3462, isActive: true },
  { id: "3", code: "WH-LA-01", name: "مستودع اللاذقية", areaId: "1027", addressLine: "حي الزراعة، جانب الكراج", latitude: 35.5317, longitude: 35.7901, isActive: true },
  { id: "4", code: "WH-HM-01", name: "مستودع حمص", areaId: "1022", addressLine: "الوعر، الشارع الرئيسي", latitude: 34.7394, longitude: 36.6721, isActive: false },
];

const stock: Record<string, StockView["countsByStatus"]> = {
  "1": { AVAILABLE: 214, ASSIGNED: 38, DELIVERED: 96, PENDING_INSPECTION: 17, UNDER_MAINTENANCE: 6, DAMAGED: 9, MISSING: 3, RETIRED: 12 },
  "2": { AVAILABLE: 88, ASSIGNED: 12, DELIVERED: 41, PENDING_INSPECTION: 5, DAMAGED: 2 },
  "3": { AVAILABLE: 60, UNDER_MAINTENANCE: 4, RETIRED: 1 },
};

let reasons: DamageReason[] = (
  [
    ["BROKEN_LID", "غطاء مكسور", "DAMAGE", true],
    ["CRACKED_BODY", "تشقّق في جسم الصندوق", "DAMAGE", true],
    ["WATER_DAMAGE", "ضرر بسبب الماء", "DAMAGE", true],
    ["BROKEN_HANDLE", "مقبض مكسور", "DAMAGE", true],
    ["QR_UNREADABLE", "رمز QR تالف", "DAMAGE", false],
    ["NOT_RETURNED", "لم يُرجعه العميل", "LOSS", true],
    ["LOST_IN_TRANSIT", "ضاع أثناء النقل", "LOSS", true],
    ["WAREHOUSE_MISSING", "غير موجود عند الجرد", "LOSS", true],
  ] as const
).map(([code, name, type, isActive], index) => ({ id: String(index + 1), code, name, type, isActive }));

const createdWarehouses = new Map<string, Warehouse>();
const createdReasons = new Map<string, DamageReason>();

export const demoAreaRefsApi: typeof areaRefsApi = {
  async list() {
    await wait();
    return areas.map((area) => ({ ...area }));
  },
};

export const demoWarehousesApi: typeof warehousesApi = {
  async list(params = {}) {
    await wait();
    const rows = warehouses
      .filter((w) => params.isActive === undefined || w.isActive === params.isActive)
      .filter((w) => !params.areaId || w.areaId === params.areaId);
    return paginate(rows, params.page, params.limit);
  },

  async create(input, idempotencyKey) {
    await wait();
    const previous = createdWarehouses.get(idempotencyKey);
    if (previous) return { ...previous };
    if (warehouses.some((w) => same(w.code, input.code))) {
      throw new InventoryRuleError("رمز المستودع مستخدم.");
    }
    const warehouse: Warehouse = { ...input, id: nextId(warehouses), isActive: input.isActive ?? true };
    warehouses = [...warehouses, warehouse];
    createdWarehouses.set(idempotencyKey, warehouse);
    return { ...warehouse };
  },

  async update(id, { reason: _reason, ...input }) {
    await wait();
    const current = warehouses.find((w) => w.id === id);
    if (!current) throw new InventoryNotFoundError();
    // Imitates "protect active reservations and resources".
    if (input.isActive === false && ((stock[id]?.ASSIGNED ?? 0) > 0 || (stock[id]?.DELIVERED ?? 0) > 0)) {
      throw new InventoryRuleError("لا يمكن تعطيل المستودع: فيه صناديق مخصّصة لطلبات أو موجودة عند العملاء.");
    }
    const updated = { ...current, ...input };
    warehouses = warehouses.map((w) => (w.id === id ? updated : w));
    return { ...updated };
  },

  async stock(warehouseId) {
    await wait();
    return { warehouseId, countsByStatus: { ...stock[warehouseId] } };
  },
};

export const demoDamageReasonsApi: typeof damageReasonsApi = {
  async list(params = {}) {
    await wait();
    const rows = reasons
      .filter((r) => !params.type || r.type === params.type)
      .filter((r) => params.isActive === undefined || r.isActive === params.isActive);
    return paginate(rows, params.page, params.limit);
  },

  async create(input, idempotencyKey) {
    await wait();
    const previous = createdReasons.get(idempotencyKey);
    if (previous) return { ...previous };
    if (reasons.some((r) => same(r.code, input.code))) {
      throw new InventoryRuleError("رمز السبب مستخدم.");
    }
    const reason: DamageReason = { ...input, id: nextId(reasons), isActive: input.isActive ?? true };
    reasons = [...reasons, reason];
    createdReasons.set(idempotencyKey, reason);
    return { ...reason };
  },

  async update(id, input) {
    await wait();
    const current = reasons.find((r) => r.id === id);
    if (!current) throw new InventoryNotFoundError();
    const updated = { ...current, ...input };
    reasons = reasons.map((r) => (r.id === id ? updated : r));
    return { ...updated };
  },
};
