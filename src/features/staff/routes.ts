import { createElement } from "react";
import type { RouteObject } from "react-router-dom";
import { RequirePermission } from "@/features/auth";
import { paths } from "@/app/navigation";
import { STAFF_PERMISSION } from "./constants";
import StaffPage from "./pages/StaffPage";
import StaffDetailsPage from "./pages/StaffDetailsPage";
import RolesPage from "./pages/RolesPage";

export const staffRoutes: RouteObject[] = [
  {
    element: createElement(RequirePermission, { perm: STAFF_PERMISSION }),
    children: [
      { path: paths.staff, Component: StaffPage },
      { path: `${paths.staff}/:staffId`, Component: StaffDetailsPage },
      { path: paths.roles, Component: RolesPage },
    ],
  },
];
