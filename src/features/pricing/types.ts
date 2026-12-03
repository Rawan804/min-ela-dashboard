/**
 * Pricing types (M10, ADM-025..031 of Naqlah_Sahlah_API_Specification_v1).
 * Money and percentages are decimal STRINGS, never floating-point numbers.
 */

/** `pricing_unit_enum` */
export type PricingUnit =
  | "FIXED"
  | "PER_UNIT"
  | "PER_DAY"
  | "PER_PERIOD"
  | "PER_UNIT_DAY"
  | "PER_KM"
  | "PER_TRIP"
  | "PER_HOUR"
  | "PER_SQUARE_METER";

/** `serviceId` and `packageId` are mutually exclusive. All empty = general rate. */
export type RateScope = {
  rateType: string;
  componentId?: number | null;
  serviceId?: number | null;
  packageId?: number | null;
  deliveryZoneId?: number | null;
};

export type Rate = RateScope & {
  id: string;
  /** DECIMAL(19,4) */
  amount: string;
  currencyCode: string;
  pricingUnit: PricingUnit;
  effectiveFrom: string;
  effectiveTo?: string | null;
};

/** The server sets `effectiveFrom`; the client never sends it. */
export type RateInput = RateScope & {
  amount: string;
  currencyCode: string;
  pricingUnit: PricingUnit;
  reason: string;
};

export type RateReplacement = { retiredRateId: string; newRate: Rate };

export type RateListQuery = {
  rateType?: string;
  serviceId?: number;
  packageId?: number;
  zoneId?: number;
  currencyCode?: string;
  /** ISO timestamp. Omit to include the history. */
  activeAt?: string;
  page?: number;
  limit?: number;
};

export type TaxRate = {
  id: string;
  code: string;
  name: string;
  /** DECIMAL(7,4) */
  ratePercent: string;
  effectiveFrom: string;
  effectiveTo?: string | null;
};

export type TaxRateListQuery = { code?: string; activeAt?: string; page?: number; limit?: number };
export type CreateTaxRateRequest = { code: string; name: string; ratePercent: string; reason: string };
export type ReplaceTaxRateRequest = { ratePercent: string; reason: string };

export type ServiceRef = { id: number; name: string };
export type PackageRef = { id: number; name: string; serviceId: number };
export type NamedRef = { id: number; name: string };
export type PricingRefs = {
  services: ServiceRef[];
  packages: PackageRef[];
  zones: NamedRef[];
  components: NamedRef[];
};

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };
export type Paginated<T> = { data: T[]; meta: PageMeta };
