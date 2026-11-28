import { axiosClient } from "@/shared/api";
import type {
  Box,
  BoxListQuery,
  BoxStatusHistory,
  CreateBoxBatchRequest,
  CreateBoxBatchResponse,
} from "@/shared/types";

export const boxQueryKeys = {
  all: ["boxes"] as const,
  lists: () => [...boxQueryKeys.all, "list"] as const,
  list: (params: BoxListQuery = {}) => [...boxQueryKeys.lists(), params] as const,
  details: () => [...boxQueryKeys.all, "detail"] as const,
  detail: (boxId: string) => [...boxQueryKeys.details(), boxId] as const,
  history: (boxId: string) =>
    [...boxQueryKeys.all, "history", boxId] as const,
};

export const boxesApi = {
  async list(params: BoxListQuery = {}): Promise<Box[]> {
    const response = await axiosClient.get<Box[]>("/admin/boxes", { params });
    return response.data;
  },

  async createBatch(input: CreateBoxBatchRequest): Promise<CreateBoxBatchResponse> {
    const response = await axiosClient.post<CreateBoxBatchResponse>(
      "/admin/boxes/batches",
      input,
    );
    return response.data;
  },

  async get(boxId: string): Promise<Box> {
    const response = await axiosClient.get<Box>(
      `/admin/boxes/${encodeURIComponent(boxId)}`,
    );
    return response.data;
  },

  async getHistory(boxId: string): Promise<BoxStatusHistory[]> {
    const response = await axiosClient.get<BoxStatusHistory[]>(
      `/admin/boxes/${encodeURIComponent(boxId)}/history`,
    );
    return response.data;
  },
};
