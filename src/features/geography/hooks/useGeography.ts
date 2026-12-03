import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { geographyQueryKeys, type governoratesApi } from "../api/governorates";
import type { zonesApi } from "../api/zones";
import type { areasApi } from "../api/areas";
import { demoAreasApi, demoGovernoratesApi, demoZonesApi } from "../api/geography.demo";
import { GeographyFieldError, GeographyRuleError } from "../errors";
import { ALL_LIMIT } from "../constants";
import { toApiError } from "@/shared/api";
import type {
  AreaListQuery,
  CreateAreaRequest,
  CreateZoneRequest,
  GovernorateListQuery,
  UpdateAreaRequest,
  UpdateGovernorateRequest,
  UpdateZoneRequest,
  ZoneListQuery,
} from "../types";

/**
 * Mock data until the backend is ready. When it is, import `governoratesApi`,
 * `zonesApi` and `areasApi` as values (remove `type`) and replace the three lines
 * below with `const governoratesSource = governoratesApi;` etc.
 */
const governoratesSource: typeof governoratesApi = demoGovernoratesApi;
const zonesSource: typeof zonesApi = demoZonesApi;
const areasSource: typeof areasApi = demoAreasApi;

export const useGovernorates = (params: GovernorateListQuery = {}) =>
  useQuery({
    queryKey: [...geographyQueryKeys.governorates, params] as const,
    queryFn: () => governoratesSource.list(params),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });

export const useZones = (params: ZoneListQuery = {}) =>
  useQuery({
    queryKey: [...geographyQueryKeys.zones, params] as const,
    queryFn: () => zonesSource.list(params),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

export const useAreas = (params: AreaListQuery) =>
  useQuery({
    queryKey: [...geographyQueryKeys.areas, params] as const,
    queryFn: () => areasSource.list(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

/** Every governorate / zone (up to the server maximum), for selects and name lookup. */
export const useAllGovernorates = () => useGovernorates({ limit: ALL_LIMIT });
export const useAllZones = () => useZones({ limit: ALL_LIMIT });

/**
 * Field errors and business-rule errors are shown inside the dialog that sent the
 * request; everything else (network, 5xx, 403, ...) is a toast.
 */
const onMutationError = (error: unknown) => {
  if (error instanceof GeographyFieldError || error instanceof GeographyRuleError) return;
  toast.error(toApiError(error).message);
};

export const useUpdateGovernorate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: number } & UpdateGovernorateRequest) =>
      governoratesSource.update(id, input),
    onSuccess: async (governorate) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: geographyQueryKeys.governorates }),
        // The coverage of its areas may have changed.
        queryClient.invalidateQueries({ queryKey: geographyQueryKeys.areas }),
      ]);
      toast.success(governorate.isActive ? "تم تفعيل المحافظة." : "تم تعطيل المحافظة.");
    },
    onError: onMutationError,
  });
};

export const useCreateZone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ input, idempotencyKey }: { input: CreateZoneRequest; idempotencyKey: string }) =>
      zonesSource.create(input, idempotencyKey),
    onSuccess: async (zone) => {
      await queryClient.invalidateQueries({ queryKey: geographyQueryKeys.zones });
      toast.success(`تم إنشاء منطقة التوصيل «${zone.name}».`);
    },
    onError: onMutationError,
  });
};

export const useUpdateZone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateZoneRequest }) =>
      zonesSource.update(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: geographyQueryKeys.zones }),
        // Zone names and the coverage of its areas may have changed.
        queryClient.invalidateQueries({ queryKey: geographyQueryKeys.areas }),
      ]);
      toast.success("تم تحديث منطقة التوصيل.");
    },
    onError: onMutationError,
  });
};

export const useCreateArea = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ input, idempotencyKey }: { input: CreateAreaRequest; idempotencyKey: string }) =>
      areasSource.create(input, idempotencyKey),
    onSuccess: async (area) => {
      await queryClient.invalidateQueries({ queryKey: geographyQueryKeys.areas });
      toast.success(`تمت إضافة الحي «${area.name}».`);
    },
    onError: onMutationError,
  });
};

export const useUpdateArea = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateAreaRequest }) =>
      areasSource.update(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: geographyQueryKeys.areas });
      toast.success("تم تحديث بيانات الحي.");
    },
    onError: onMutationError,
  });
};
