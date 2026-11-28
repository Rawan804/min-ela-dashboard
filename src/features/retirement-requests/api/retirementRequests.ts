import { axiosClient } from "@/shared/api";
import type {
  DecideRetirementRequest,
  RetirementRequest,
  RetirementRequestListQuery,
} from "@/shared/types";

export const retirementRequestQueryKeys = {
  all: ["box-retirement-requests"] as const,
  lists: () => [...retirementRequestQueryKeys.all, "list"] as const,
  list: (params: RetirementRequestListQuery = {}) =>
    [...retirementRequestQueryKeys.lists(), params] as const,
  details: () => [...retirementRequestQueryKeys.all, "detail"] as const,
  detail: (requestId: string) =>
    [...retirementRequestQueryKeys.details(), requestId] as const,
};

export const retirementRequestsApi = {
  async list(params: RetirementRequestListQuery = {}): Promise<RetirementRequest[]> {
    const response = await axiosClient.get<RetirementRequest[]>(
      "/admin/box-retirement-requests",
      { params },
    );
    return response.data;
  },

  async get(requestId: string): Promise<RetirementRequest> {
    const response = await axiosClient.get<RetirementRequest>(
      `/admin/box-retirement-requests/${encodeURIComponent(requestId)}`,
    );
    return response.data;
  },

  async decide(
    requestId: string,
    input: DecideRetirementRequest,
  ): Promise<void> {
    await axiosClient.post<void>(
      `/admin/box-retirement-requests/${encodeURIComponent(requestId)}/decision`,
      input,
    );
  },
};
