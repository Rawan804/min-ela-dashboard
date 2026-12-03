import { createElement } from "react";
import type { RouteObject } from "react-router-dom";
import { RequirePermission } from "@/features/auth";
import { paths } from "@/app/navigation";
import ServicesPage from "./pages/ServicesPage";
import ServiceDetailsPage from "./pages/ServiceDetailsPage";

export const servicesRoutes: RouteObject[] = [
  {
    element: createElement(RequirePermission, { perm: "pricing.manage" }),
    children: [
      { path: paths.services, Component: ServicesPage },
      { path: "services/:serviceId", Component: ServiceDetailsPage },
    ],
  },
];
