import { createElement } from "react";
import type { RouteObject } from "react-router-dom";
import { RequirePermission } from "@/features/auth";
import PackagesPage from "./pages/PackagesPage";
import PackageDetailsPage from "./pages/PackageDetailsPage";

export const packagesRoutes: RouteObject[] = [
  {
    element: createElement(RequirePermission, { perm: "pricing.manage" }),
    children: [
      { path: "packages", Component: PackagesPage },
      { path: "packages/:packageId", Component: PackageDetailsPage },
    ],
  },
];
