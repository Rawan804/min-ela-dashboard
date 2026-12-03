import type { PricingUnit } from "./types";

export const PAGE_SIZE = 20;
export const NAME_MAX_LENGTH = 100;
export const CODE_MAX_LENGTH = 40;
export const REASON_MAX_LENGTH = 500;

export const AMOUNT_PATTERN = /^\d{1,15}(\.\d{1,4})?$/;
export const PERCENT_PATTERN = /^(100(\.0{1,4})?|\d{1,2}(\.\d{1,4})?)$/;
export const CODE_PATTERN = /^[A-Z0-9_-]{2,40}$/;

export const PRICING_UNIT_LABELS: Record<PricingUnit, string> = {
  FIXED: "مبلغ ثابت",
  PER_UNIT: "لكل وحدة",
  PER_DAY: "لكل يوم",
  PER_PERIOD: "لكل فترة",
  PER_UNIT_DAY: "لكل وحدة يومياً",
  PER_KM: "لكل كيلومتر",
  PER_TRIP: "لكل رحلة",
  PER_HOUR: "لكل ساعة",
  PER_SQUARE_METER: "لكل متر مربع",
};

/**
 * PLACEHOLDERS: the spec has no approved registry for rate types or currency yet.
 * Replace these two lists when the backend publishes them.
 */
export const RATE_TYPES: Record<string, string> = {
  PACKAGE_BASE: "السعر الأساسي للباقة",
  BOX_RENTAL: "إيجار الصندوق",
  BOX_DEPOSIT: "تأمين الصندوق",
  DELIVERY: "التوصيل",
  STORAGE: "التخزين",
};
export const CURRENCIES: Record<string, string> = { SYP: "ليرة سورية", USD: "دولار أمريكي" };
