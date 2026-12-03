import type {
  PermissionScope,
  RoleCode,
  Staff,
  StaffRoleCode,
  StaffStatus,
} from "./types";

export const PAGE_SIZE = 20;
export const REGISTRY_PAGE_SIZE = 50;
export const SEARCH_DEBOUNCE_MS = 300;
export const SEARCH_MAX_LENGTH = 100;
export const IDENTITY_REF_MAX_LENGTH = 255;
export const REASON_MAX_LENGTH = 500;

/**
 * Permission codes are not final yet (spec section 15). Same placeholder
 * guard as the users feature until the real codes are decided.
 */
export const STAFF_PERMISSION = "pricing.manage" as const;

export const STAFF_STATUSES: StaffStatus[] = ["ACTIVE", "SUSPENDED", "DEACTIVATED"];

export const staffStatusLabels: Record<StaffStatus, string> = {
  ACTIVE: "فعّال",
  SUSPENDED: "موقوف",
  DEACTIVATED: "معطّل",
};

export const staffStatusDescriptions: Record<StaffStatus, string> = {
  ACTIVE: "يستطيع الموظف تسجيل الدخول واستخدام النظام.",
  SUSPENDED: "إيقاف مؤقت: يُمنع الوصول فوراً ويمكن إعادة التفعيل لاحقاً.",
  DEACTIVATED: "مثلاً عند ترك الموظف للعمل. الحساب لا يُحذف أبداً.",
};

export const isStaffStatus = (value: string | null): value is StaffStatus =>
  value !== null && (STAFF_STATUSES as string[]).includes(value);

export const STAFF_ROLE_CODES: StaffRoleCode[] = [
  "ADMIN",
  "OPERATIONS",
  "INVENTORY",
  "FIELD_TEAM_LEADER",
];

export const isStaffRoleCode = (value: string | null): value is StaffRoleCode =>
  value !== null && (STAFF_ROLE_CODES as string[]).includes(value);

/** Spec 10.1: the warehouse is optional for ADMIN and required for the operational roles. */
export const roleRequiresWarehouse = (code: RoleCode): boolean =>
  code === "OPERATIONS" || code === "INVENTORY" || code === "FIELD_TEAM_LEADER";

export const permissionScopeLabels: Record<PermissionScope, string> = {
  ALL: "كل السجلات",
  OWN: "سجلاته هو",
  WAREHOUSE: "سجلات مستودعه",
  ASSIGNED: "المهام المسندة إليه",
  TEAM: "سجلات فريقه",
};

/** Short Arabic description and default access scope of each role (spec sections 1 and 9.1). */
export const roleMeta: Record<RoleCode, { description: string; scope: PermissionScope }> = {
  ADMIN: {
    description: "إدارة النظام: الحسابات والكتالوج والأسعار والمستودعات والإعدادات.",
    scope: "ALL",
  },
  CUSTOMER: {
    description: "حساب العميل: يطلب الخدمات ويتابع طلباته وفواتيره.",
    scope: "OWN",
  },
  OPERATIONS: {
    description: "العمليات والجدولة: متابعة الطلبات وإصدار العروض وإسناد المهام والموارد.",
    scope: "WAREHOUSE",
  },
  INVENTORY: {
    description: "المخزون والمستودعات: تسجيل الصناديق وتخصيصها وتجهيزها وإرجاعها.",
    scope: "WAREHOUSE",
  },
  FIELD_TEAM_LEADER: {
    description: "قائد الفريق الميداني: تنفيذ المهام المسندة والتسليم والفحص.",
    scope: "ASSIGNED",
  },
};

/** Arabic names of permission groups (the part of the code before the first dot). */
export const permissionGroupLabels: Record<string, string> = {
  staff: "الموظفون",
  user: "الحسابات",
  role: "الأدوار والصلاحيات",
  audit: "سجل التدقيق",
  geography: "البيانات الجغرافية",
  warehouse: "المستودعات",
  team: "الفرق",
  vehicle: "المركبات",
  service: "الخدمات",
  package: "الباقات",
  pricing: "التسعير",
  settings: "الإعدادات",
  file: "الملفات",
  order: "الطلبات",
  task: "المهام",
  inventory: "المخزون",
  box: "الصناديق",
  inspection: "الفحص",
  payment: "المدفوعات",
  invoice: "الفواتير",
  finance: "المالية",
  profile: "الملف الشخصي",
};

/** Groups by the part of the code before the first dot: `order.view` goes under `order`. */
export function groupByModule<T>(
  items: T[],
  getCode: (item: T) => string,
  getName: (item: T) => string,
) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = getCode(item).split(".")[0];
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()]
    .map(([key, list]) => ({
      key,
      label: permissionGroupLabels[key] ?? key,
      items: [...list].sort((a, b) => getName(a).localeCompare(getName(b), "ar")),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "ar"));
}

export const formatNumber = (value: number) => value.toLocaleString("ar-u-nu-latn");

export const fullName = (staff: Pick<Staff, "firstName" | "lastName">) =>
  `${staff.firstName} ${staff.lastName}`.trim();

/**
 * The shape of the logged-in user comes from `GET /me` (id, email, ...).
 * Loose match by id or e-mail. Used to hide the role / status actions on your own
 * account (the spec only protects the last ADMIN, so this guard is a UI choice).
 */
export function isCurrentUser(authUser: unknown, staff: Staff): boolean {
  const current = authUser as { id?: string; email?: string } | null | undefined;
  if (!current) return false;
  if (current.id && current.id === staff.id) return true;
  return Boolean(
    current.email && staff.email && current.email.toLowerCase() === staff.email.toLowerCase(),
  );
}
