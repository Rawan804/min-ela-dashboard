import { axiosClient } from "@/shared/api";
import { translateStaffError } from "../errors";
import { toRole, type Envelope, type RoleDto } from "./mappers";
import type {
  PageMeta,
  PermissionList,
  PermissionListQuery,
  Role,
  RoleGrant,
} from "../types";

export const roleQueryKeys = {
  all: ["roles"] as const,
  list: () => [...roleQueryKeys.all, "list"] as const,
  grants: (roleId: number) => [...roleQueryKeys.all, "grants", roleId] as const,
  registry: (params: PermissionListQuery = {}) =>
    [...roleQueryKeys.all, "registry", params] as const,
};

/** The roles and permissions are read only: there is no create / update / delete here on purpose. */
export const rolesApi = {
  /** ADM-003: the five fixed roles. */
  async list(): Promise<Role[]> {
    try {
      const response = await axiosClient.get<Envelope<RoleDto[]>>("/admin/roles");
      return response.data.data.map(toRole);
    } catch (error) {
      throw translateStaffError(error);
    }
  },

  /** ADM-047: audit view of what the seed granted to the role. */
  async grants(roleId: number): Promise<RoleGrant[]> {
    try {
      const response = await axiosClient.get<Envelope<RoleGrant[]>>(
        `/admin/roles/${roleId}/permissions`,
      );
      return response.data.data;
    } catch (error) {
      throw translateStaffError(error);
    }
  },

  /** ADM-046: the permission registry (read only). */
  async permissions(params: PermissionListQuery = {}): Promise<PermissionList> {
    try {
      const response = await axiosClient.get<{ data: PermissionList["data"]; meta: PageMeta }>(
        "/admin/permissions",
        { params },
      );
      return { data: response.data.data, meta: response.data.meta };
    } catch (error) {
      throw translateStaffError(error);
    }
  },
};
