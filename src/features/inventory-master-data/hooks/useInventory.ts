import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { inventoryQueryKeys, type areaRefsApi, type warehousesApi } from "../api/warehouses";
import type { damageReasonsApi } from "../api/damageReasons";
import { demoAreaRefsApi, demoDamageReasonsApi, demoWarehousesApi } from "../api/inventory.demo";
import { InventoryFieldError, InventoryRuleError } from "../errors";
import { toApiError } from "@/shared/api";
import type {
  CreateDamageReasonRequest,
  CreateWarehouseRequest,
  DamageReasonListQuery,
  UpdateDamageReasonRequest,
  UpdateWarehouseRequest,
  WarehouseListQuery,
} from "../types";

/**
 * Mock data until the backend is ready. When it is, import the real objects as values
 * (remove `type`) and assign them to the three constants below.
 */
const warehousesSource: typeof warehousesApi = demoWarehousesApi;
const areaRefsSource: typeof areaRefsApi = demoAreaRefsApi;
const reasonsSource: typeof damageReasonsApi = demoDamageReasonsApi;

export const useWarehouses = (params: WarehouseListQuery) =>
  useQuery({
    queryKey: [...inventoryQueryKeys.warehouses, params] as const,
    queryFn: () => warehousesSource.list(params),
    placeholderData: keepPreviousData,
  });

export const useAreaRefs = () =>
  useQuery({
    queryKey: inventoryQueryKeys.areas,
    queryFn: () => areaRefsSource.list(),
    staleTime: 5 * 60_000,
  });

export const useWarehouseStock = (warehouseId: string) =>
  useQuery({
    queryKey: [...inventoryQueryKeys.stock, warehouseId] as const,
    queryFn: () => warehousesSource.stock(warehouseId),
  });

export const useDamageReasons = (params: DamageReasonListQuery) =>
  useQuery({
    queryKey: [...inventoryQueryKeys.reasons, params] as const,
    queryFn: () => reasonsSource.list(params),
    placeholderData: keepPreviousData,
  });

/** Field and rule errors are shown inside the dialog; everything else is a toast. */
const onMutationError = (error: unknown) => {
  if (error instanceof InventoryFieldError || error instanceof InventoryRuleError) return;
  toast.error(toApiError(error).message);
};

function useInventoryMutation<V, R>(
  key: readonly string[],
  mutationFn: (variables: V) => Promise<R>,
  success: (result: R) => string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: key });
      toast.success(success(result));
    },
    onError: onMutationError,
  });
}

export const useCreateWarehouse = () =>
  useInventoryMutation(
    inventoryQueryKeys.warehouses,
    ({ input, idempotencyKey }: { input: CreateWarehouseRequest; idempotencyKey: string }) =>
      warehousesSource.create(input, idempotencyKey),
    (w) => `تم إنشاء «${w.name}».`,
  );

export const useUpdateWarehouse = () =>
  useInventoryMutation(
    inventoryQueryKeys.warehouses,
    ({ id, input }: { id: string; input: UpdateWarehouseRequest }) =>
      warehousesSource.update(id, input),
    () => "تم تحديث المستودع.",
  );

export const useCreateDamageReason = () =>
  useInventoryMutation(
    inventoryQueryKeys.reasons,
    ({ input, idempotencyKey }: { input: CreateDamageReasonRequest; idempotencyKey: string }) =>
      reasonsSource.create(input, idempotencyKey),
    (r) => `تمت إضافة السبب «${r.name}».`,
  );

export const useUpdateDamageReason = () =>
  useInventoryMutation(
    inventoryQueryKeys.reasons,
    ({ id, input }: { id: string; input: UpdateDamageReasonRequest }) =>
      reasonsSource.update(id, input),
    () => "تم تحديث السبب.",
  );
