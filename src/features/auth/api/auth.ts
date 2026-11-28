import type { AuthUser, LoginInput } from "@/shared/types";
import { MOCK_USERS } from "../config/mockUsers";

export const authApi = {
  async login({ email, password }: LoginInput): Promise<AuthUser> {
    await new Promise((r) => setTimeout(r, 400));
    const found = MOCK_USERS.find((u) => u.email === email && u.password === password);
    if (!found) throw new Error("البريد أو كلمة المرور غير صحيحة");
    return found.user;
    // لاحقاً: return http<User>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  },
  async logout() {
    // لاحقاً: await http("/auth/logout", { method: "POST" });
  },
};