import { createContext, useContext, useState, type ReactNode } from "react";
import { authApi } from "../api/auth";
import { hasPermission } from "../utils/hasPermission";
import type { AuthUser, LoginInput } from "@/shared/types";

type AuthCtx = {
  user: AuthUser | null;
  login: (v: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  can: (perm: string) => boolean;
};
const Ctx = createContext<AuthCtx>(null!);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try { return JSON.parse(localStorage.getItem("user") ?? "null"); } catch { return null; }
  });

  const login = async (v: LoginInput) => {
    const u = await authApi.login(v);
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
  };
  const logout = async () => {
    await authApi.logout();
    localStorage.removeItem("user");
    setUser(null);
  };
  const can = (permission: string) => hasPermission(user, permission);

  return <Ctx.Provider value={{ user, login, logout, can }}>{children}</Ctx.Provider>;
}