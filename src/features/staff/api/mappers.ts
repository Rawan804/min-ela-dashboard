import type { Role, RoleCode, RoleRef, Staff, StaffStatus, StaffView } from "../types";

/**
 * Wire shapes (spec section 10.1). The exact field names of the nested objects are
 * proposals until the OpenAPI file exists, so they are mapped in this one file.
 */
export type RoleDto = { roleId: number; code: RoleCode; name: string };

export type UserAdminDto = {
  id: string;
  firstName: string;
  lastName: string;
  role: RoleDto;
  status: StaffStatus;
  staffProfile?: { employeeNo: string; warehouseId?: string | null } | null;
  email?: string | null;
  phone?: string | null;
};

export type StaffViewDto = {
  userId: string;
  employeeNo: string;
  warehouseId?: string | null;
  role: RoleDto;
  status: StaffStatus;
};

/** Success envelope of section 9.2. */
export type Envelope<T> = { data: T; requestId?: string };

export const toRoleRef = (dto: RoleDto): RoleRef => ({
  id: dto.roleId,
  code: dto.code,
  name: dto.name,
});

export const toRole = (dto: RoleDto): Role => ({
  ...toRoleRef(dto),
  category: dto.code === "CUSTOMER" ? "CUSTOMER" : "STAFF",
});

export const toStaff = (dto: UserAdminDto): Staff => ({
  id: dto.id,
  firstName: dto.firstName,
  lastName: dto.lastName,
  email: dto.email ?? null,
  phone: dto.phone ?? null,
  role: toRoleRef(dto.role),
  status: dto.status,
  employeeNo: dto.staffProfile?.employeeNo ?? "",
  warehouseId: dto.staffProfile?.warehouseId ?? null,
});

export const toStaffView = (dto: StaffViewDto): StaffView => ({
  userId: dto.userId,
  employeeNo: dto.employeeNo,
  warehouseId: dto.warehouseId ?? null,
  role: toRoleRef(dto.role),
  status: dto.status,
});
