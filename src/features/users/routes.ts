import { createElement } from "react";
import type { RouteObject } from "react-router-dom";
import { RequirePermission } from "@/features/auth";
import { paths } from "@/app/navigation";
import UsersPage from "./pages/UsersPage";
import UserDetailsPage from "./pages/UserDetailsPage";

export const usersRoutes: RouteObject[] = [
  {
    element: createElement(RequirePermission, { perm: "pricing.manage" }),
    children: [
      { path: paths.users, Component: UsersPage },
      { path: `${paths.users}/:userId`, Component: UserDetailsPage },
    ],
  },
];
