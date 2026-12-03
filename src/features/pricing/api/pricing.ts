import { getList, postOne } from "./http";
import type {
  CreateTaxRateRequest,
  NamedRef,
  Paginated,
  PricingRefs,
  Rate,
  RateInput,
  RateListQuery,
  RateReplacement,
  ReplaceTaxRateRequest,
  TaxRate,
  TaxRateListQuery,
} from "../types";

export const pricingQueryKeys = {
  rates: ["pricing", "rates"] as const,
  taxes: ["pricing", "tax-rates"] as const,
  refs: ["pricing", "refs"] as const,
};

const id = encodeURIComponent;

export const priceRatesApi = {
  /** ADM-025 */
  list: (params: RateListQuery = {}): Promise<Paginated<Rate>> =>
    getList<Rate>("/admin/price-rates", params),
  /** ADM-026 */
  create: (input: RateInput, key: string): Promise<Rate> =>
    postOne<Rate>("/admin/price-rates", input, key),
  /** ADM-027: closes the old rate and creates the new one atomically. */
  replace: (rateId: string, input: RateInput, key: string): Promise<RateReplacement> =>
    postOne<RateReplacement>(`/admin/price-rates/${id(rateId)}/replace`, input, key),
  /** ADM-028: no deletion exists. */
  retire: (rateId: string, reason: string, key: string): Promise<Rate> =>
    postOne<Rate>(`/admin/price-rates/${id(rateId)}/retire`, { reason }, key),
};

export const taxRatesApi = {
  /** ADM-029 */
  list: (params: TaxRateListQuery = {}): Promise<Paginated<TaxRate>> =>
    getList<TaxRate>("/admin/tax-rates", params),
  /** ADM-030 */
  create: (input: CreateTaxRateRequest, key: string): Promise<TaxRate> =>
    postOne<TaxRate>("/admin/tax-rates", input, key),
  /** ADM-031 */
  replace: (taxRateId: string, input: ReplaceTaxRateRequest, key: string): Promise<TaxRate> =>
    postOne<TaxRate>(`/admin/tax-rates/${id(taxRateId)}/replace`, input, key),
};

/** The response DTOs of these references are not defined in the spec: normalize here only. */
type Raw = { id: number; name?: string; nameAr?: string; serviceId?: number };
const named = (row: Raw): NamedRef => ({ id: row.id, name: row.nameAr ?? row.name ?? String(row.id) });

export const pricingRefsApi = {
  /** ADM-019, ADM-023, ADM-011, ADM-021 */
  async all(): Promise<PricingRefs> {
    const [services, packages, zones, components] = await Promise.all([
      getList<Raw>("/admin/services"),
      getList<Raw>("/admin/packages"),
      getList<Raw>("/admin/delivery-zones", { limit: 100 }),
      getList<Raw>("/admin/service-components"),
    ]);
    return {
      services: services.data.map(named),
      packages: packages.data.map((row) => ({ ...named(row), serviceId: row.serviceId ?? 0 })),
      zones: zones.data.map(named),
      components: components.data.map(named),
    };
  },
};
