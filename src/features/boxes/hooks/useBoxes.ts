import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { boxQueryKeys, type boxesApi } from "../api/boxes";
import { demoBoxesApi } from "../api/boxes.demo";
import { toApiError } from "@/shared/api";
import type { BoxListQuery, CreateBoxBatchRequest } from "@/shared/types";

/**
 * Backend is not ready yet, so mock data is used.
 * When it is ready: import `boxesApi` as a value from "../api/boxes"
 * (remove `type`), and replace the line below with `const api = boxesApi;`.
 * Both objects have the same method names and signatures.
 */
const api: typeof boxesApi = demoBoxesApi;

export const useBoxes = (params: BoxListQuery) =>
  useQuery({
    queryKey: boxQueryKeys.list(params),
    queryFn: () => api.list(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const useBox = (id: string | undefined) =>
  useQuery({
    queryKey: boxQueryKeys.detail(id ?? ""),
    queryFn: () => {
      if (!id) throw new Error("A box ID is required.");
      return api.get(id);
    },
    enabled: Boolean(id),
  });

export const useBoxHistory = (id: string | undefined) =>
  useQuery({
    queryKey: boxQueryKeys.history(id ?? ""),
    queryFn: () => {
      if (!id) throw new Error("A box ID is required.");
      return api.getHistory(id);
    },
    enabled: Boolean(id),
  });

export const useCreateBoxBatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBoxBatchRequest) => api.createBatch(input),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: boxQueryKeys.all });
      toast.success(`تم إنشاء ${result.createdCount.toLocaleString("ar-u-nu-latn")} صندوق.`);
    },
    onError: (error: unknown) => toast.error(toApiError(error).message),
  });
};
