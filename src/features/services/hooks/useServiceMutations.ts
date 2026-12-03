import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { serviceQueryKeys } from "../api/services.api";
import { servicesRepository } from "@/shared/config/servicesDataSource";
import { toApiError } from "@/shared/api";
import type { EntityId } from "@/shared/api";
import type { ServiceComponentPatch, ServicePatch } from "../api/services.types";

export function useServiceMutations() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: serviceQueryKeys.all });

  /**
   * Form errors are shown inline by the caller (input is preserved), so `update` and
   * `updateComponent` don't toast failures themselves. `setActive` has no form, so it does.
   */
  const update = useMutation({
    mutationFn: ({ id, patch }: { id: EntityId; patch: ServicePatch }) => servicesRepository.update(id, patch),
    onSuccess: async () => {
      await refresh();
      toast.success("تم حفظ التغييرات.");
    },
  });

  const setActive = useMutation({
    mutationFn: ({ id, isActive }: { id: EntityId; isActive: boolean }) =>
      servicesRepository.update(id, { isActive }),
    onSuccess: async (_data, { isActive }) => {
      await refresh();
      toast.success(isActive ? "تم تفعيل الخدمة." : "تم تعطيل الخدمة.");
    },
    onError: (error) => toast.error(toApiError(error).message),
  });

  const updateComponent = useMutation({
    mutationFn: ({ id, patch }: { id: EntityId; patch: ServiceComponentPatch }) =>
      servicesRepository.updateComponent(id, patch),
    onSuccess: async () => {
      await refresh();
      toast.success("تم حفظ المكوّن.");
    },
  });

  return { update, setActive, updateComponent };
}
