import { isAxiosError } from "axios";
import { axiosClient } from "@/shared/api";
import { StaffNotFoundError, translateStaffError } from "../errors";
import {
  toStaff,
  toStaffView,
  type Envelope,
  type StaffViewDto,
  type UserAdminDto,
} from "./mappers";
import type {
  ChangeStaffRoleRequest,
  ChangeStaffWarehouseRequest,
  CreateStaffRequest,
  PageMeta,
  Staff,
  StaffList,
  StaffListQuery,
  StaffView,
  UpdateStaffStatusRequest,
} from "../types";

export const staffQueryKeys = {
  all: ["staff"] as const,
  lists: () => [...staffQueryKeys.all, "list"] as const,
  list: (params: StaffListQuery = {}) => [...staffQueryKeys.lists(), params] as const,
  details: () => [...staffQueryKeys.all, "detail"] as const,
  detail: (staffId: string) => [...staffQueryKeys.details(), staffId] as const,
};

const path = (staffId: string) => encodeURIComponent(staffId);

export const staffApi = {
  /**
   * ADM-001. There is no staff-only list in the spec, so `staffOnly` is a PROPOSED
   * parameter that excludes CUSTOMER accounts (backend question). Until it exists,
   * "all roles" would also return customers.
   */
  async list(params: StaffListQuery = {}): Promise<StaffList> {
    try {
      const response = await axiosClient.get<{ data: UserAdminDto[]; meta: PageMeta }>(
        "/admin/users",
        { params: { ...params, staffOnly: true } },
      );
      return { data: response.data.data.map(toStaff), meta: response.data.meta };
    } catch (error) {
      throw translateStaffError(error);
    }
  },

  /** ADM-002. */
  async get(staffId: string): Promise<Staff> {
    try {
      const response = await axiosClient.get<Envelope<UserAdminDto>>(
        `/admin/users/${path(staffId)}`,
      );
      return toStaff(response.data.data);
    } catch (error) {
      // An invalid id in the path is shown like a missing staff member.
      if (isAxiosError(error) && error.response?.status === 400) throw new StaffNotFoundError();
      throw translateStaffError(error);
    }
  },

  /** ADM-004. `idempotencyKey` makes a double click safe. */
  async create(input: CreateStaffRequest, idempotencyKey: string): Promise<StaffView> {
    try {
      const response = await axiosClient.post<Envelope<StaffViewDto>>("/admin/staff", input, {
        headers: { "Idempotency-Key": idempotencyKey },
      });
      return toStaffView(response.data.data);
    } catch (error) {
      throw translateStaffError(error);
    }
  },

  /** ADM-005. */
  async changeRole(staffId: string, input: ChangeStaffRoleRequest): Promise<StaffView> {
    try {
      const response = await axiosClient.patch<Envelope<StaffViewDto>>(
        `/admin/staff/${path(staffId)}/role`,
        input,
      );
      return toStaffView(response.data.data);
    } catch (error) {
      throw translateStaffError(error);
    }
  },

  /** ADM-007. */
  async changeWarehouse(staffId: string, input: ChangeStaffWarehouseRequest): Promise<StaffView> {
    try {
      const response = await axiosClient.patch<Envelope<StaffViewDto>>(
        `/admin/staff/${path(staffId)}/warehouse`,
        input,
      );
      return toStaffView(response.data.data);
    } catch (error) {
      throw translateStaffError(error);
    }
  },

  /** ADM-006. Returns the full account, so the screens refresh from the response. */
  async updateStatus(staffId: string, input: UpdateStaffStatusRequest): Promise<Staff> {
    try {
      const response = await axiosClient.post<Envelope<UserAdminDto>>(
        `/admin/users/${path(staffId)}/status`,
        input,
      );
      return toStaff(response.data.data);
    } catch (error) {
      throw translateStaffError(error);
    }
  },
};
