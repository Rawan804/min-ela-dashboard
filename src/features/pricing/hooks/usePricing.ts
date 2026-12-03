import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { pricingQueryKeys, type priceRatesApi, type pricingRefsApi, type taxRatesApi } from "../api/pricing";
import { demoPriceRatesApi, demoPricingRefsApi, demoTaxRatesApi } from "../api/pricing.demo";
import { PricingFieldError, PricingRuleError } from "../errors";
import { toApiError } from "@/shared/api";
import type {
  CreateTaxRateRequest,
  RateInput,
  RateListQuery,
  ReplaceTaxRateRequest,
  TaxRateListQuery,
} from "../types";

/**
 * Mock data until the backend is ready. When it is, import the real objects as values
 * (remove `type`) and assign them to the three constants below.
 */
const ratesSource: typeof priceRatesApi = demoPriceRatesApi;
const taxesSource: typeof taxRatesApi = demoTaxRatesApi;
const refsSource: typeof pricingRefsApi = demoPricingRefsApi;

export const usePricingRefs = () =>
  useQuery({ queryKey: pricingQueryKeys.refs, queryFn: () => refsSource.all(), staleTime: 5 * 60_000 });

export const useRates = (params: RateListQuery & { currentOnly: boolean }) =>
  useQuery({
    queryKey: [...pricingQueryKeys.rates, params] as const,
    // `activeAt` is taken at request time, so it is not part of the cache key.
    queryFn: () => {
      const { currentOnly, ...query } = params;
      return ratesSource.list({ ...query, activeAt: currentOnly ? new Date().toISOString() : undefined });
    },
    placeholderData: keepPreviousData,
  });

export const useTaxRates = (params: TaxRateListQuery & { currentOnly: boolean }) =>
  useQuery({
    queryKey: [...pricingQueryKeys.taxes, params] as const,
    queryFn: () => {
      const { currentOnly, ...query } = params;
      return taxesSource.list({ ...query, activeAt: currentOnly ? new Date().toISOString() : undefined });
    },
    placeholderData: keepPreviousData,
  });

/** Field and rule errors are shown inside the dialog; everything else is a toast. */
const onMutationError = (error: unknown) => {
  if (error instanceof PricingFieldError || error instanceof PricingRuleError) return;
  toast.error(toApiError(error).message);
};

function usePricingMutation<V, R>(key: readonly string[], mutationFn: (v: V) => Promise<R>, success: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: key });
      toast.success(success);
    },
    onError: onMutationError,
  });
}

export const useCreateRate = () =>
  usePricingMutation(
    pricingQueryKeys.rates,
    (v: { input: RateInput; key: string }) => ratesSource.create(v.input, v.key),
    "تمت إضافة التعرفة.",
  );
export const useReplaceRate = () =>
  usePricingMutation(
    pricingQueryKeys.rates,
    (v: { id: string; input: RateInput; key: string }) => ratesSource.replace(v.id, v.input, v.key),
    "تم استبدال التعرفة.",
  );
export const useRetireRate = () =>
  usePricingMutation(
    pricingQueryKeys.rates,
    (v: { id: string; reason: string; key: string }) => ratesSource.retire(v.id, v.reason, v.key),
    "تم إنهاء التعرفة.",
  );
export const useCreateTaxRate = () =>
  usePricingMutation(
    pricingQueryKeys.taxes,
    (v: { input: CreateTaxRateRequest; key: string }) => taxesSource.create(v.input, v.key),
    "تمت إضافة الضريبة.",
  );
export const useReplaceTaxRate = () =>
  usePricingMutation(
    pricingQueryKeys.taxes,
    (v: { id: string; input: ReplaceTaxRateRequest; key: string }) => taxesSource.replace(v.id, v.input, v.key),
    "تم استبدال المعدل.",
  );
