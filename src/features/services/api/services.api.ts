import { axiosClient } from "@/shared/api";
import type { ApiEnvelope, ApiListEnvelope, EntityId } from "@/shared/api";
import type {
  ServiceComponentDto,
  ServiceComponentPatch,
  ServiceDto,
  ServicePatch,
  ServicesRepository,
} from "./services.types";

export const serviceQueryKeys = {
  all: ["services"] as const,
  list: () => [...serviceQueryKeys.all, "list"] as const,
  components: () => [...serviceQueryKeys.all, "components"] as const,
};

const serviceUrl = (id: EntityId) => `/admin/services/${encodeURIComponent(String(id))}`;
const componentUrl = (id: EntityId) => `/admin/service-components/${encodeURIComponent(String(id))}`;

/** Real backend implementation. Paths are relative to the client's `/v1` base URL. */
export const realServicesApi: ServicesRepository = {
  async list() {
    const response = await axiosClient.get<ApiListEnvelope<ServiceDto>>("/admin/services");
    const items = response.data.data ?? [];
    return { data: items, total: response.data.meta?.total ?? items.length };
  },

  async update(serviceId: EntityId, patch: ServicePatch) {
    const response = await axiosClient.patch<ApiEnvelope<ServiceDto>>(serviceUrl(serviceId), patch);
    return response.data.data;
  },

  async listComponents() {
    const response = await axiosClient.get<ApiListEnvelope<ServiceComponentDto>>("/admin/service-components");
    return response.data.data ?? [];
  },

  async updateComponent(componentId: EntityId, patch: ServiceComponentPatch) {
    const response = await axiosClient.patch<ApiEnvelope<ServiceComponentDto>>(componentUrl(componentId), patch);
    return response.data.data;
  },
};
