import { axiosClient } from "@/shared/api";
import type {
  CreateServiceRequest,
  Service,
  ServiceListQuery,
  ServiceListResponse,
  UpdateServiceRequest,
  UpdateServiceStatusRequest,
} from "@/shared/types";

export const serviceQueryKeys = {
  all: ["services"] as const,
  lists: () => [...serviceQueryKeys.all, "list"] as const,
  list: (params: ServiceListQuery = {}) => [...serviceQueryKeys.lists(), params] as const,
  details: () => [...serviceQueryKeys.all, "detail"] as const,
  detail: (serviceId: string) => [...serviceQueryKeys.details(), serviceId] as const,
};

export const servicesApi = {
  async list(params: ServiceListQuery = {}): Promise<ServiceListResponse> {
    const response = await axiosClient.get<ServiceListResponse>("/admin/services", { params });
    return response.data;
  },

  async create(input: CreateServiceRequest): Promise<void> {
    await axiosClient.post<void>("/admin/services", input);
  },

  async get(serviceId: string): Promise<Service> {
    const response = await axiosClient.get<Service>(
      `/admin/services/${encodeURIComponent(serviceId)}`,
    );
    return response.data;
  },

  async update(serviceId: string, input: UpdateServiceRequest): Promise<void> {
    await axiosClient.patch<void>(
      `/admin/services/${encodeURIComponent(serviceId)}`,
      input,
    );
  },

  async updateStatus(
    serviceId: string,
    input: UpdateServiceStatusRequest,
  ): Promise<void> {
    await axiosClient.patch<void>(
      `/admin/services/${encodeURIComponent(serviceId)}/status`,
      input,
    );
  },
};
