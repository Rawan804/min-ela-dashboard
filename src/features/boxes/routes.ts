import { createElement } from "react";
import type { RouteObject } from "react-router-dom";
import { RequirePermission } from "@/features/auth";
import { paths } from "@/app/navigation";
import BoxesPage from "./pages/BoxesPage";
import BoxDetailsPage from "./pages/BoxDetailsPage";

export const boxesRoutes: RouteObject[] = [
  {
    element: createElement(RequirePermission, { perm: "pricing.manage" }),
    children: [
      { path: paths.boxes, Component: BoxesPage },
      { path: `${paths.boxes}/:boxId`, Component: BoxDetailsPage },
    ],
  },
];
