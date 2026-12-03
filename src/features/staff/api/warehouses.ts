import { axiosClient } from "@/shared/api";
import type { Warehouse } from "../types";

export const warehouseQueryKeys = {
  all: ["warehouses"] as const,
};

export const warehousesApi = {
  /**
   * ADM-036. Returns active and inactive warehouses (an old assignment can point to an
   * inactive one); the forms only offer the active ones. 100 is the maximum page size.
   */
  async list(): Promise<Warehouse[]> {
    const response = await axiosClient.get<{ data: Warehouse[] }>("/admin/warehouses", {
      params: { limit: 100 },
    });
    return response.data.data;
  },
};
