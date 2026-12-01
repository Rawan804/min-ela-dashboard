import { axiosClient } from "@/shared/api";
import type { ApiEnvelope, ApiListEnvelope, EntityId } from "@/shared/api";
import type {
  PackageDto,
  PackageListParams,
  PackagesRepository,
  UpdatePackageRequest,
} from "./packages.types";

export const packageQueryKeys = {
  all: ["packages"] as const,
  lists: () => [...packageQueryKeys.all, "list"] as const,
  list: (params: PackageListParams = {}) => [...packageQueryKeys.lists(), params] as const,
};

const packageUrl = (id: EntityId) => `/admin/packages/${encodeURIComponent(String(id))}`;

/** Real backend implementation. Paths are relative to the client's `/v1` base URL. */
export const realPackagesApi: PackagesRepository = {
  async list(params: PackageListParams = {}) {
    // Only documented query parameters are sent; undefined values are dropped by axios.
    const response = await axiosClient.get<ApiListEnvelope<PackageDto>>("/admin/packages", {
      params: { serviceId: params.serviceId, isActive: params.isActive },
    });
    const items = response.data.data ?? [];
    return { data: items, total: response.data.meta?.total ?? items.length };
  },

  async update(packageId: EntityId, request: UpdatePackageRequest) {
    const response = await axiosClient.patch<ApiEnvelope<PackageDto>>(packageUrl(packageId), request);
    return response.data.data;
  },
};
