import type { RouteObject } from "react-router-dom";
import { paths } from "@/app/navigation";
import LoginPage from "./pages/LoginPage";

export const authRoutes: RouteObject[] = [
  { path: paths.login, Component: LoginPage },
];
