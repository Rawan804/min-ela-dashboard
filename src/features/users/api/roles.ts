import { axiosClient } from "@/shared/api";
import type { User } from "@/shared/types";

// Roles are read-only and used only to populate the role selector.
// TODO: move to a dedicated `roles` feature when it is built.
type Role = NonNullable<User["role"]>;

export const roleQueryKeys = {
  all: ["roles"] as const,
};

export const rolesApi = {
  async list(): Promise<Role[]> {
    const response = await axiosClient.get<Role[]>("/admin/roles");
    return response.data;
  },
};
