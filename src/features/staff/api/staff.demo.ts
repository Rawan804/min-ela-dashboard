import { StaffFieldError, StaffNotFoundError, staffErrorMessages } from "../errors";
import { roleRequiresWarehouse } from "../constants";
import type {
  ChangeStaffRoleRequest,
  ChangeStaffWarehouseRequest,
  CreateStaffRequest,
  PageMeta,
  Permission,
  PermissionList,
  PermissionListQuery,
  PermissionScope,
  Role,
  RoleGrant,
  Staff,
  StaffList,
  StaffListQuery,
  StaffView,
  UpdateStaffStatusRequest,
  Warehouse,
} from "../types";

/**
 * Mock data layer. Same method names / signatures as `staffApi`, `rolesApi` and
 * `warehousesApi`, so switching to the real backend is a few lines in
 * hooks/useStaff.ts.
 */

const warehouses: Warehouse[] = [
  { id: "10000000-0000-4000-8000-000000000001", code: "DAMASCUS_MAIN", name: "مستودع دمشق الرئيسي", isActive: true },
  { id: "10000000-0000-4000-8000-000000000002", code: "ALEPPO_MAIN", name: "مستودع حلب", isActive: true },
  { id: "10000000-0000-4000-8000-000000000003", code: "HOMS_MAIN", name: "مستودع حمص", isActive: true },
  { id: "10000000-0000-4000-8000-000000000004", code: "LATAKIA_OLD", name: "مستودع اللاذقية (متوقف)", isActive: false },
];
const activeWarehouses = warehouses.filter((item) => item.isActive);

/** The five fixed roles (ADM-003). */
const roles: Role[] = [
  { id: 1, code: "ADMIN", name: "مدير النظام", category: "STAFF" },
  { id: 2, code: "CUSTOMER", name: "عميل", category: "CUSTOMER" },
  { id: 3, code: "OPERATIONS", name: "العمليات", category: "STAFF" },
  { id: 4, code: "INVENTORY", name: "المخزون", category: "STAFF" },
  { id: 5, code: "FIELD_TEAM_LEADER", name: "قائد فريق ميداني", category: "STAFF" },
];
const roleByCode = (code: string) => roles.find((role) => role.code === code)!;
const roleRef = (role: Role) => ({ id: role.id, code: role.code, name: role.name });

const names: [string, string, string][] = [
  ["ليلى", "حداد", "layla.h"],
  ["أحمد", "الخطيب", "ahmad.k"],
  ["رنا", "سعيد", "rana.s"],
  ["محمد", "العلي", "mohammad.a"],
  ["سارة", "المصري", "sara.m"],
  ["خالد", "درويش", "khaled.d"],
  ["هالة", "منصور", "hala.m"],
  ["عمر", "النجار", "omar.n"],
  ["هدى", "القاسم", "huda.q"],
  ["يوسف", "حداد", "yousef.h"],
  ["دانا", "السيد", "dana.s"],
  ["بشار", "عيسى", "bashar.i"],
  ["نور", "الدين", "nour.d"],
  ["ريم", "الأحمد", "reem.a"],
  ["طارق", "منصور", "tarek.m"],
  ["لين", "البكري", "lin.b"],
  ["ماهر", "سليمان", "maher.s"],
  ["جود", "العمر", "joud.o"],
  ["فادي", "ناصر", "fadi.n"],
  ["سلمى", "الرفاعي", "salma.r"],
  ["كرم", "يوسف", "karam.y"],
  ["ميس", "الجبان", "mais.j"],
  ["زياد", "كنعان", "ziad.k"],
  ["هبة", "الصباغ", "hiba.s"],
  ["وسيم", "ديب", "wasim.d"],
  ["محمود", "دياب", "mahmoud.d"],
];

const roleOrder = ["OPERATIONS", "INVENTORY", "FIELD_TEAM_LEADER"] as const;
const employeeNo = (n: number) => `EMP-${String(n).padStart(6, "0")}`;

let staffList: Staff[] = names.map(([firstName, lastName, handle], index) => {
  const isAdmin = index === 0 || index === 13;
  const role = roleByCode(isAdmin ? "ADMIN" : roleOrder[index % roleOrder.length]);
  const hiddenContact = index % 10 === 9; // contact data depends on the caller's grants
  return {
    id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    firstName,
    lastName,
    email: hiddenContact ? null : `${handle}@example.com`,
    phone: hiddenContact ? null : `+96393${String(1000000 + index * 137911).slice(0, 7)}`,
    role: roleRef(role),
    status: index % 7 === 6 ? "DEACTIVATED" : index % 9 === 5 ? "SUSPENDED" : "ACTIVE",
    employeeNo: employeeNo(index + 1),
    // ADMIN: warehouse is optional (one of the two admins has one).
    warehouseId: roleRequiresWarehouse(role.code)
      ? activeWarehouses[index % activeWarehouses.length].id
      : index === 13
        ? activeWarehouses[0].id
        : null,
  };
});

/** Verified Auth0 identities that are not staff yet (what `identityRef` points to). */
const identities = [
  { ref: "auth0|66f1a2b3c4d5e6f7a8b9c001", firstName: "ندى", lastName: "الحلبي", email: "nada.h@example.com", phone: "+963944000001" },
  { ref: "auth0|66f1a2b3c4d5e6f7a8b9c002", firstName: "غسان", lastName: "الشامي", email: "ghassan.s@example.com", phone: "+963944000002" },
  { ref: "auth0|66f1a2b3c4d5e6f7a8b9c003", firstName: "رغد", lastName: "النابلسي", email: "raghad.n@example.com", phone: "+963944000003" },
  { ref: "auth0|66f1a2b3c4d5e6f7a8b9c004", firstName: "أنس", lastName: "الكردي", email: "anas.k@example.com", phone: "+963944000004" },
];
const provisioned = new Set<string>();

/** Demo only: identities the create form can suggest. Replace with `[]` for the real backend. */
export const demoIdentityHints = (): string[] =>
  identities.filter((item) => !provisioned.has(item.ref)).map((item) => item.ref);

/** The permission registry (ADM-046). */
const registry: [string, string][] = [
  ["staff.view", "عرض الموظفين"],
  ["staff.manage", "إدارة الموظفين"],
  ["user.view", "عرض الحسابات"],
  ["user.status", "تغيير حالة الحسابات"],
  ["role.view", "عرض الأدوار والصلاحيات"],
  ["audit.view", "عرض سجل التدقيق"],
  ["geography.view", "عرض البيانات الجغرافية"],
  ["geography.manage", "إدارة البيانات الجغرافية"],
  ["warehouse.view", "عرض المستودعات"],
  ["warehouse.manage", "إدارة المستودعات"],
  ["team.view", "عرض الفرق"],
  ["team.manage", "إدارة الفرق"],
  ["vehicle.manage", "إدارة المركبات"],
  ["service.manage", "إدارة الخدمات"],
  ["package.manage", "إدارة الباقات"],
  ["pricing.view", "عرض التعرفات"],
  ["pricing.manage", "إدارة التعرفات"],
  ["settings.manage", "إدارة الإعدادات"],
  ["file.manage", "إدارة الملفات"],
  ["order.view", "عرض الطلبات"],
  ["order.create", "إنشاء طلب"],
  ["order.quote", "إصدار العروض"],
  ["order.schedule", "جدولة الطلبات"],
  ["order.assign", "إسناد الطلبات"],
  ["order.cancel", "إلغاء الطلبات"],
  ["task.view", "عرض المهام"],
  ["task.execute", "تنفيذ المهام"],
  ["inventory.view", "عرض المخزون"],
  ["box.register", "تسجيل الصناديق"],
  ["box.allocate", "تخصيص الصناديق"],
  ["box.transfer", "نقل الصناديق"],
  ["box.condition", "تسجيل حالة الصندوق"],
  ["inspection.create", "إنشاء فحص"],
  ["inspection.correction.create", "إنشاء تصحيح فحص"],
  ["inspection.correction.approve", "اعتماد تصحيح فحص"],
  ["payment.collect", "قبض المدفوعات"],
  ["invoice.view", "عرض الفواتير"],
  ["finance.correction.request", "طلب تصحيح مالي"],
  ["finance.correction.approve", "اعتماد تصحيح مالي"],
  ["finance.correction.reject", "رفض تصحيح مالي"],
  ["finance.correction.read", "عرض التصحيحات المالية"],
  ["finance.correction.refund", "رد مبلغ تصحيح"],
  ["profile.update", "تعديل الملف الشخصي"],
];
const registryList: Permission[] = registry.map(([code, name]) => ({ code, name }));

/** Seed grants per role (ADM-047). Finance grants are not assigned yet (open decision). */
const grantsByRole: Record<string, [string, PermissionScope][]> = {
  ADMIN: [
    ["staff.view", "ALL"], ["staff.manage", "ALL"], ["user.view", "ALL"], ["user.status", "ALL"],
    ["role.view", "ALL"], ["audit.view", "ALL"], ["geography.view", "ALL"], ["geography.manage", "ALL"],
    ["warehouse.view", "ALL"], ["warehouse.manage", "ALL"], ["team.view", "ALL"], ["team.manage", "ALL"],
    ["vehicle.manage", "ALL"], ["service.manage", "ALL"], ["package.manage", "ALL"], ["pricing.view", "ALL"],
    ["pricing.manage", "ALL"], ["settings.manage", "ALL"], ["file.manage", "ALL"], ["order.view", "ALL"],
  ],
  CUSTOMER: [
    ["order.view", "OWN"], ["order.create", "OWN"], ["order.quote", "OWN"],
    ["invoice.view", "OWN"], ["profile.update", "OWN"],
  ],
  OPERATIONS: [
    ["order.view", "WAREHOUSE"], ["order.quote", "WAREHOUSE"], ["order.schedule", "WAREHOUSE"],
    ["order.assign", "WAREHOUSE"], ["order.cancel", "WAREHOUSE"], ["task.view", "WAREHOUSE"],
    ["team.view", "WAREHOUSE"], ["inventory.view", "WAREHOUSE"], ["inspection.correction.create", "WAREHOUSE"],
  ],
  INVENTORY: [
    ["inventory.view", "WAREHOUSE"], ["box.register", "WAREHOUSE"], ["box.allocate", "WAREHOUSE"],
    ["box.transfer", "WAREHOUSE"], ["box.condition", "WAREHOUSE"], ["order.view", "WAREHOUSE"],
  ],
  FIELD_TEAM_LEADER: [
    ["task.view", "ASSIGNED"], ["task.execute", "ASSIGNED"], ["inspection.create", "ASSIGNED"],
    ["payment.collect", "ASSIGNED"], ["order.view", "ASSIGNED"],
  ],
};

const wait = () => new Promise((resolve) => setTimeout(resolve, 180));
const copy = (staff: Staff): Staff => ({ ...staff, role: { ...staff.role } });
const employeeSerial = (staff: Staff) => Number(staff.employeeNo.slice(4));
const normalize = (value: string) => value.trim().toLowerCase();
const toView = (staff: Staff): StaffView => ({
  userId: staff.id,
  employeeNo: staff.employeeNo,
  warehouseId: staff.warehouseId,
  role: { ...staff.role },
  status: staff.status,
});
const meta = (page: number, limit: number, total: number): PageMeta => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

/** Spec test T02: the last ACTIVE admin can neither be demoted nor deactivated. */
const isLastActiveAdmin = (staff: Staff) =>
  staff.role.code === "ADMIN" &&
  staff.status === "ACTIVE" &&
  staffList.filter((item) => item.role.code === "ADMIN" && item.status === "ACTIVE").length <= 1;

const replace = (updated: Staff) => {
  staffList = staffList.map((item) => (item.id === updated.id ? updated : item));
};

// Same Idempotency-Key -> same result (the backend promises this).
const created = new Map<string, StaffView>();

export const demoStaffApi = {
  async list(params: StaffListQuery = {}): Promise<StaffList> {
    await wait();
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const q = normalize(params.search ?? "");
    const filtered = staffList
      .filter((item) => !params.role || item.role.code === params.role)
      .filter((item) => !params.status || item.status === params.status)
      .filter((item) => !params.warehouseId || item.warehouseId === params.warehouseId)
      .filter(
        (item) =>
          !q ||
          normalize(`${item.firstName} ${item.lastName}`).includes(q) ||
          normalize(item.email ?? "").includes(q) ||
          (item.phone ?? "").includes(q) ||
          normalize(item.employeeNo).includes(q),
      )
      .sort((a, b) => employeeSerial(b) - employeeSerial(a));
    return {
      data: filtered.slice((page - 1) * limit, page * limit).map(copy),
      meta: meta(page, limit, filtered.length),
    };
  },

  async get(id: string): Promise<Staff> {
    await wait();
    const staff = staffList.find((item) => item.id === id);
    if (!staff) throw new StaffNotFoundError();
    return copy(staff);
  },

  async create(input: CreateStaffRequest, idempotencyKey: string): Promise<StaffView> {
    await wait();
    const previous = created.get(idempotencyKey);
    if (previous) return previous;

    const fields: Partial<Record<"identityRef" | "roleId" | "warehouseId", string>> = {};
    const identity = identities.find((item) => item.ref === input.identityRef.trim());
    if (!identity) fields.identityRef = staffErrorMessages.IDENTITY_NOT_FOUND;
    else if (provisioned.has(identity.ref)) {
      fields.identityRef = staffErrorMessages.IDENTITY_ALREADY_PROVISIONED;
    }

    const role = roles.find((item) => item.id === input.roleId);
    if (!role || role.category !== "STAFF") {
      fields.roleId = staffErrorMessages.RESOURCE_NOT_FOUND;
    }

    if (input.warehouseId) {
      const found = activeWarehouses.find((item) => item.id === input.warehouseId);
      if (!found) fields.warehouseId = staffErrorMessages.WAREHOUSE_NOT_AVAILABLE;
    } else if (role && roleRequiresWarehouse(role.code)) {
      fields.warehouseId = staffErrorMessages.WAREHOUSE_REQUIRED;
    }
    if (Object.keys(fields).length || !identity || !role) throw new StaffFieldError(fields);

    const next = Math.max(...staffList.map(employeeSerial)) + 1;
    const staff: Staff = {
      id: crypto.randomUUID(),
      firstName: identity.firstName,
      lastName: identity.lastName,
      email: identity.email,
      phone: identity.phone,
      role: roleRef(role),
      status: "ACTIVE",
      employeeNo: employeeNo(next),
      warehouseId: input.warehouseId ?? null,
    };
    staffList = [staff, ...staffList];
    provisioned.add(identity.ref);
    const view = toView(staff);
    created.set(idempotencyKey, view);
    return view;
  },

  async changeRole(id: string, input: ChangeStaffRoleRequest): Promise<StaffView> {
    await wait();
    const current = staffList.find((item) => item.id === id);
    if (!current) throw new StaffNotFoundError();
    const role = roles.find((item) => item.id === input.roleId);
    if (!role || role.category !== "STAFF") {
      throw new StaffFieldError({ roleId: staffErrorMessages.RESOURCE_NOT_FOUND });
    }
    if (role.id === current.role.id) {
      throw new StaffFieldError({ roleId: staffErrorMessages.SAME_ROLE });
    }
    if (isLastActiveAdmin(current)) throw new Error(staffErrorMessages.LAST_ADMIN_PROTECTED);
    if (roleRequiresWarehouse(role.code) && !current.warehouseId) {
      throw new StaffFieldError({ warehouseId: staffErrorMessages.WAREHOUSE_REQUIRED });
    }
    const updated: Staff = { ...current, role: roleRef(role) };
    replace(updated);
    return toView(updated);
  },

  async changeWarehouse(id: string, input: ChangeStaffWarehouseRequest): Promise<StaffView> {
    await wait();
    const current = staffList.find((item) => item.id === id);
    if (!current) throw new StaffNotFoundError();
    if (!activeWarehouses.some((item) => item.id === input.warehouseId)) {
      throw new StaffFieldError({ warehouseId: staffErrorMessages.WAREHOUSE_NOT_AVAILABLE });
    }
    if (current.warehouseId === input.warehouseId) {
      throw new StaffFieldError({ warehouseId: staffErrorMessages.SAME_WAREHOUSE });
    }
    const updated: Staff = { ...current, warehouseId: input.warehouseId };
    replace(updated);
    return toView(updated);
  },

  async updateStatus(id: string, input: UpdateStaffStatusRequest): Promise<Staff> {
    await wait();
    const current = staffList.find((item) => item.id === id);
    if (!current) throw new StaffNotFoundError();
    if (current.status === input.status) return copy(current);
    if (isLastActiveAdmin(current)) throw new Error(staffErrorMessages.LAST_ADMIN_PROTECTED);
    const updated: Staff = { ...current, status: input.status };
    replace(updated);
    return copy(updated);
  },
};

export const demoRolesApi = {
  async list(): Promise<Role[]> {
    await wait();
    return roles.map((role) => ({ ...role }));
  },

  async grants(roleId: number): Promise<RoleGrant[]> {
    await wait();
    const role = roles.find((item) => item.id === roleId);
    if (!role) throw new Error(staffErrorMessages.RESOURCE_NOT_FOUND);
    return (grantsByRole[role.code] ?? []).map(([permissionCode, scope]) => ({
      permissionCode,
      scope,
    }));
  },

  async permissions(params: PermissionListQuery = {}): Promise<PermissionList> {
    await wait();
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 20));
    const q = normalize(params.search ?? "");
    const filtered = registryList.filter(
      (item) => !q || item.code.includes(q) || item.name.includes(q),
    );
    return {
      data: filtered.slice((page - 1) * limit, page * limit).map((item) => ({ ...item })),
      meta: meta(page, limit, filtered.length),
    };
  },
};

export const demoWarehousesApi = {
  async list(): Promise<Warehouse[]> {
    await wait();
    return warehouses.map((item) => ({ ...item }));
  },
};
