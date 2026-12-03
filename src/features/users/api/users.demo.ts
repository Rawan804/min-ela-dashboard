import type {
  CreateUserRequest,
  UpdateUserRequest,
  UpdateUserStatusRequest,
  User,
  UserListQuery,
} from "@/shared/types";
import { UserFieldError } from "../errors";
import type { UserRole } from "../constants";

/**
 * Mock data layer. Same method names / signatures as `usersApi` and `rolesApi`
 * so switching to the real backend is a one-line change in hooks/useUsers.ts.
 */

const roles: UserRole[] = [
  { id: "demo-role-admin", name: "ADMIN", displayName: "مدير النظام" },
  { id: "demo-role-operations", name: "OPERATIONS_STAFF", displayName: "موظف العمليات" },
  { id: "demo-role-inventory", name: "INVENTORY_STAFF", displayName: "موظف المخزن" },
  { id: "demo-role-field", name: "FIELD_LEADER", displayName: "مسؤول الفريق الميداني" },
];

const names: [string, string][] = [
  ["مدير النظام", "admin"],
  ["أحمد الخطيب", "ahmad.khatib"],
  ["ليلى الحلبي", "layla.halabi"],
  ["محمد العلي", "mohammad.ali"],
  ["سارة المصري", "sara.masri"],
  ["خالد درويش", "khaled.darwish"],
  ["رنا الشامي", "rana.shami"],
  ["عمر النجار", "omar.najjar"],
  ["هدى القاسم", "huda.qasem"],
  ["يوسف حداد", "yousef.haddad"],
  ["دانا السيد", "dana.sayed"],
  ["بشار عيسى", "bashar.issa"],
  ["نور الدين", "nour.deen"],
  ["ريم الأحمد", "reem.ahmad"],
  ["طارق منصور", "tarek.mansour"],
  ["لين البكري", "lin.bakri"],
  ["ماهر سليمان", "maher.sulaiman"],
  ["جود العمر", "joud.omar"],
  ["فادي ناصر", "fadi.nasser"],
  ["سلمى الرفاعي", "salma.rifai"],
  ["كرم يوسف", "karam.yousef"],
  ["ميس الجبان", "mais.jaban"],
  ["زياد كنعان", "ziad.kanaan"],
  ["هبة الصباغ", "hiba.sabbagh"],
  ["وسيم ديب", "wasim.deeb"],
  ["آية الزعبي", "aya.zoubi"],
];

const roleFor = (index: number): UserRole =>
  index === 0 ? roles[0] : roles[1 + ((index - 1) % 3)];

let users: User[] = names.map(([fullName, handle], index) => ({
  id: `demo-user-${String(index + 1).padStart(3, "0")}`,
  fullName,
  email: `${handle}@example.com`,
  phone: `+9639${String(10000000 + index * 137911).slice(0, 8)}`,
  role: roleFor(index),
  status: index % 7 === 6 ? "INACTIVE" : "ACTIVE",
  createdAt: new Date(Date.UTC(2026, 5, 1 + index * 5, 9, 0)).toISOString(),
}));

const wait = () => new Promise((resolve) => setTimeout(resolve, 180));
const copy = (user: User): User => ({ ...user, role: { ...user.role } });
const byNewest = (a: User, b: User) =>
  new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime();
const emailTaken = (email: string, exceptId?: string) =>
  users.some((user) => user.id !== exceptId && user.email.toLowerCase() === email.toLowerCase());
const notFound = () => new Error("تعذّر العثور على المستخدم.");
const EMAIL_TAKEN = "هذا البريد الإلكتروني مستخدم مسبقاً.";

export const demoUsersApi = {
  async list(params: UserListQuery = {}): Promise<User[]> {
    await wait();
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.max(1, params.limit ?? 20);
    return users
      .filter((user) => !params.roleId || user.role.id === params.roleId)
      .filter((user) => !params.status || user.status === params.status)
      .sort(byNewest)
      .slice((page - 1) * limit, page * limit)
      .map(copy);
  },

  async create(input: CreateUserRequest): Promise<void> {
    await wait();
    if (emailTaken(input.email)) throw new UserFieldError("email", EMAIL_TAKEN);
    const role = roles.find((item) => item.id === input.roleId);
    if (!role) throw new Error("الدور المحدد غير موجود.");
    users = [
      {
        id: `demo-user-${crypto.randomUUID()}`,
        fullName: input.fullName,
        email: input.email,
        phone: input.phone ?? "",
        role,
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
      },
      ...users,
    ];
  },

  async get(id: string): Promise<User> {
    await wait();
    const user = users.find((item) => item.id === id);
    if (!user) throw notFound();
    return copy(user);
  },

  async update(id: string, input: UpdateUserRequest): Promise<void> {
    await wait();
    if (!users.some((user) => user.id === id)) throw notFound();
    if (input.email && emailTaken(input.email, id)) throw new UserFieldError("email", EMAIL_TAKEN);
    let role: UserRole | undefined;
    if (input.roleId) {
      role = roles.find((item) => item.id === input.roleId);
      if (!role) throw new Error("الدور المحدد غير موجود.");
    }
    users = users.map((user) =>
      user.id === id
        ? {
            ...user,
            ...(input.fullName !== undefined && { fullName: input.fullName }),
            ...(input.email !== undefined && { email: input.email }),
            ...(input.phone !== undefined && { phone: input.phone }),
            ...(role && { role }),
          }
        : user,
    );
  },

  async updateStatus(id: string, input: UpdateUserStatusRequest): Promise<void> {
    await wait();
    if (!users.some((user) => user.id === id)) throw notFound();
    users = users.map((user) => (user.id === id ? { ...user, status: input.status } : user));
  },
};

export const demoRolesApi = {
  async list(): Promise<UserRole[]> {
    await wait();
    return roles.map((role) => ({ ...role }));
  },
};
