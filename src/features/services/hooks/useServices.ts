import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { demoServicesApi } from "../api/services.demo";
import { serviceQueryKeys } from "../api/services";
import { toApiError } from "@/shared/api";
import type { DemoServiceInput as ServiceInput, ServiceStatus } from "@/shared/types";

export const useServices = () =>
  useQuery({
    queryKey: serviceQueryKeys.list(),
    queryFn: demoServicesApi.list,
    staleTime: 60_000,
  });

export const useService = (id: string | null, enabled: boolean) =>
  useQuery({
    queryKey: serviceQueryKeys.detail(id ?? ""),
    queryFn: () => {
      if (!id) throw new Error("A service ID is required.");
      return demoServicesApi.get(id);
    },
    enabled: Boolean(id) && enabled,
  });

function useServiceMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<void>,
  successMessage: string,
  shouldNotify: (variables: TVariables) => boolean = () => true,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: serviceQueryKeys.all });
      if (shouldNotify(variables)) toast.success(successMessage);
    },
    onError: (error: unknown) => toast.error(toApiError(error).message),
  });
}

export const useCreateService = () =>
  useServiceMutation(
    ({ input, image }: { input: ServiceInput; image?: string | null }) =>
      demoServicesApi.create(input, image),
    "تمت إضافة الخدمة.",
  );

export const useUpdateService = () =>
  useServiceMutation(
    ({ id, input, image }: {
      id: string;
      input: ServiceInput;
      image?: string | null;
      quiet?: boolean;
    }) =>
      demoServicesApi.update(id, input, image),
    "تم تحديث الخدمة.",
    ({ quiet }) => !quiet,
  );

export const useUpdateServiceStatus = () =>
  useServiceMutation(
    ({ id, status }: { id: string; status: ServiceStatus; quiet?: boolean }) =>
      demoServicesApi.updateStatus(id, status),
    "تم تحديث حالة الخدمة.",
    ({ quiet }) => !quiet,
  );

export const useDeleteService = () =>
  useServiceMutation(
    ({ id }: { id: string }) => demoServicesApi.delete(id),
    "تم حذف الخدمة من بيانات العرض.",
  );
