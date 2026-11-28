import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function RequireAuth() {
  const { user } = useAuth();
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

export function RequirePermission({ perm }: { perm: string }) {
  const { can } = useAuth();
  return can(perm) ? <Outlet /> : <div className="p-6">ليس لديك صلاحية لهذه الصفحة</div>;
}