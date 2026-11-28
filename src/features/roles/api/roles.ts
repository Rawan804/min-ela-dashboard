import { axiosClient } from "@/shared/api";
import type { Permission, Role } from "@/shared/types";

export const roleQueryKeys = {
  all: ["roles"] as const,
  list: () => [...roleQueryKeys.all, "list"] as const,
  permissions: () => [...roleQueryKeys.all, "permissions"] as const,
};

export const rolesApi = {
  async list(): Promise<Role[]> {
    const response = await axiosClient.get<Role[]>("/admin/roles");
    return response.data;
  },

  async listPermissions(): Promise<Permission[]> {
    const response = await axiosClient.get<Permission[]>("/admin/permissions");
    return response.data;
  },
};
