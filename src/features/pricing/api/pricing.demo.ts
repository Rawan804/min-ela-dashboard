import { PricingNotFoundError, PricingRuleError } from "../errors";
import { isCurrent } from "../format";
import type { priceRatesApi, pricingRefsApi, taxRatesApi } from "./pricing";
import type { Paginated, PricingRefs, Rate, RateScope, TaxRate } from "../types";

/** Mock data with the same signatures as the real API objects. Prices are NOT real. */

const wait = () => new Promise((resolve) => setTimeout(resolve, 180));

function paginate<T extends object>(rows: T[], page = 1, limit = 20): Paginated<T> {
  return {
    data: rows.slice((page - 1) * limit, page * limit).map((row) => ({ ...row })),
    meta: { page, limit, total: rows.length, totalPages: Math.ceil(rows.length / limit) },
  };
}

const refs: PricingRefs = {
  services: [
    { id: 1, name: "نقل المنزل" },
    { id: 2, name: "نقل المكتب" },
    { id: 3, name: "تأجير الصناديق" },
    { id: 4, name: "التخزين" },
  ],
  packages: [
    { id: 1, name: "باقة الشقة الصغيرة", serviceId: 1 },
    { id: 2, name: "باقة الشقة الكبيرة", serviceId: 1 },
    { id: 3, name: "باقة المكتب", serviceId: 2 },
    { id: 4, name: "باقة 10 صناديق", serviceId: 3 },
  ],
  zones: [
    { id: 1, name: "دمشق الكبرى" },
    { id: 2, name: "الساحل" },
    { id: 4, name: "الوسط" },
  ],
  components: [
    { id: 1, name: "التغليف" },
    { id: 2, name: "الفك والتركيب" },
  ],
};

const day = (offset: number) => new Date(Date.now() - offset * 86_400_000).toISOString();

const base = { componentId: null, serviceId: null, packageId: null, deliveryZoneId: null, effectiveTo: null };
let rates: Rate[] = [
  { ...base, id: "1", rateType: "DELIVERY", amount: "50000.0000", currencyCode: "SYP", pricingUnit: "PER_TRIP", effectiveFrom: day(90) },
  { ...base, id: "2", rateType: "DELIVERY", deliveryZoneId: 2, amount: "75000.0000", currencyCode: "SYP", pricingUnit: "PER_TRIP", effectiveFrom: day(60) },
  { ...base, id: "3", rateType: "BOX_RENTAL", serviceId: 3, amount: "1500.0000", currencyCode: "SYP", pricingUnit: "PER_UNIT_DAY", effectiveFrom: day(45) },
  { ...base, id: "4", rateType: "BOX_RENTAL", serviceId: 3, amount: "1200.0000", currencyCode: "SYP", pricingUnit: "PER_UNIT_DAY", effectiveFrom: day(200), effectiveTo: day(45) },
  { ...base, id: "5", rateType: "PACKAGE_BASE", packageId: 1, deliveryZoneId: 1, amount: "900000.0000", currencyCode: "SYP", pricingUnit: "FIXED", effectiveFrom: day(30) },
  { ...base, id: "6", rateType: "PACKAGE_BASE", packageId: 2, amount: "1600000.0000", currencyCode: "SYP", pricingUnit: "FIXED", effectiveFrom: day(30) },
  { ...base, id: "7", rateType: "STORAGE", serviceId: 4, amount: "2.5000", currencyCode: "USD", pricingUnit: "PER_DAY", effectiveFrom: day(20) },
  { ...base, id: "8", rateType: "BOX_DEPOSIT", amount: "25000.0000", currencyCode: "SYP", pricingUnit: "PER_UNIT", effectiveFrom: day(120) },
];

let taxes: TaxRate[] = [
  { id: "1", code: "VAT", name: "ضريبة القيمة المضافة (تجريبية)", ratePercent: "5.0000", effectiveFrom: day(100), effectiveTo: null },
  { id: "2", code: "LOCAL_FEE", name: "رسم محلي (تجريبي)", ratePercent: "1.5000", effectiveFrom: day(40), effectiveTo: null },
];

const created = new Map<string, unknown>();
async function once<T>(key: string, run: () => T): Promise<T> {
  await wait();
  if (!created.has(key)) created.set(key, run());
  return created.get(key) as T;
}

const nextId = (rows: { id: string }[]) => String(Math.max(0, ...rows.map((r) => Number(r.id))) + 1);

const sameScope = (a: RateScope & { currencyCode: string }, b: RateScope & { currencyCode: string }) =>
  a.rateType === b.rateType &&
  a.currencyCode === b.currencyCode &&
  (a.componentId ?? null) === (b.componentId ?? null) &&
  (a.serviceId ?? null) === (b.serviceId ?? null) &&
  (a.packageId ?? null) === (b.packageId ?? null) &&
  (a.deliveryZoneId ?? null) === (b.deliveryZoneId ?? null);

function openRate(rateId: string) {
  const rate = rates.find((r) => r.id === rateId);
  if (!rate) throw new PricingNotFoundError();
  if (!isCurrent(rate)) throw new PricingRuleError("هذه التعرفة منتهية بالفعل.");
  return rate;
}

const close = (rateId: string, at: string) => {
  rates = rates.map((r) => (r.id === rateId ? { ...r, effectiveTo: at } : r));
};

export const demoPricingRefsApi: typeof pricingRefsApi = {
  async all() {
    await wait();
    return structuredClone(refs);
  },
};

export const demoPriceRatesApi: typeof priceRatesApi = {
  async list(params = {}) {
    await wait();
    const at = params.activeAt ? new Date(params.activeAt).getTime() : null;
    const rows = rates
      .filter((r) => !params.rateType || r.rateType === params.rateType)
      .filter((r) => !params.serviceId || r.serviceId === params.serviceId)
      .filter((r) => !params.packageId || r.packageId === params.packageId)
      .filter((r) => !params.zoneId || r.deliveryZoneId === params.zoneId)
      .filter((r) => !params.currencyCode || r.currencyCode === params.currencyCode)
      .filter(
        (r) =>
          at === null ||
          (Date.parse(r.effectiveFrom) <= at && (!r.effectiveTo || Date.parse(r.effectiveTo) > at)),
      )
      .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));
    return paginate(rows, params.page, params.limit);
  },

  create: ({ reason: _reason, ...input }, key) =>
    once(key, () => {
      if (rates.some((r) => isCurrent(r) && sameScope(r, input))) {
        throw new PricingRuleError("توجد تعرفة سارية لنفس النطاق. استخدم «استبدال» بدل الإضافة.");
      }
      const rate: Rate = { ...input, id: nextId(rates), effectiveFrom: new Date().toISOString(), effectiveTo: null };
      rates = [rate, ...rates];
      return rate;
    }),

  replace: (rateId, { reason: _reason, ...input }, key) =>
    once(key, () => {
      openRate(rateId);
      const now = new Date().toISOString();
      close(rateId, now);
      const newRate: Rate = { ...input, id: nextId(rates), effectiveFrom: now, effectiveTo: null };
      rates = [newRate, ...rates];
      return { retiredRateId: rateId, newRate };
    }),

  retire: (rateId, _reason, key) =>
    once(key, () => {
      const rate = openRate(rateId);
      const general = !rate.serviceId && !rate.packageId && !rate.deliveryZoneId && !rate.componentId;
      // Imitates "check a replacement exists where required" (no zero fallback).
      if (general) {
        throw new PricingRuleError("هذه التعرفة العامة هي البديل الأخير لنوعها. استبدلها بدل إنهائها.");
      }
      const effectiveTo = new Date().toISOString();
      close(rateId, effectiveTo);
      return { ...rate, effectiveTo };
    }),
};

export const demoTaxRatesApi: typeof taxRatesApi = {
  async list(params = {}) {
    await wait();
    const rows = taxes
      .filter((t) => !params.code || t.code === params.code)
      .filter((t) => !params.activeAt || isCurrent(t))
      .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));
    return paginate(rows, params.page, params.limit);
  },

  create: ({ reason: _reason, ...input }, key) =>
    once(key, () => {
      if (taxes.some((t) => t.code === input.code && isCurrent(t))) {
        throw new PricingRuleError("يوجد معدل سارٍ بهذا الرمز. استخدم «استبدال».");
      }
      const tax: TaxRate = { ...input, id: nextId(taxes), effectiveFrom: new Date().toISOString(), effectiveTo: null };
      taxes = [tax, ...taxes];
      return tax;
    }),

  replace: (taxId, { ratePercent }, key) =>
    once(key, () => {
      const old = taxes.find((t) => t.id === taxId);
      if (!old) throw new PricingNotFoundError();
      if (!isCurrent(old)) throw new PricingRuleError("هذا المعدل منتهٍ بالفعل.");
      const now = new Date().toISOString();
      const next: TaxRate = { ...old, id: nextId(taxes), ratePercent, effectiveFrom: now, effectiveTo: null };
      taxes = [next, ...taxes.map((t) => (t.id === taxId ? { ...t, effectiveTo: now } : t))];
      return next;
    }),
};
