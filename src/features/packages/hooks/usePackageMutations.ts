import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { packageQueryKeys } from "../api/packages.api";
import { packagesRepository } from "@/shared/config/packagesDataSource";
import type { EntityId } from "@/shared/api";
import type { UpdatePackageRequest } from "../api/packages.types";

/**
 * One mutation covers edit and activate/deactivate: both are PATCH /admin/packages/{id} + reason.
 * Failures are surfaced inline by the calling dialog so the user's input is preserved.
 */
export function usePackageMutations() {
  const queryClient = useQueryClient();

  const update = useMutation({
    mutationFn: ({ id, request }: { id: EntityId; request: UpdatePackageRequest }) =>
      packagesRepository.update(id, request),
    onSuccess: async (_data, { request }) => {
      await queryClient.invalidateQueries({ queryKey: packageQueryKeys.all });
      const onlyStatus = Object.keys(request).every((k) => k === "isActive" || k === "reason");
      toast.success(
        onlyStatus && request.isActive !== undefined
          ? request.isActive ? "تم تفعيل الباقة." : "تم تعطيل الباقة."
          : "تم حفظ التغييرات.",
      );
    },
  });

  return { update };
}
