import { createBrowserRouter } from "react-router-dom";
import { authRoutes, RequireAuth } from "@/features/auth";
import { overviewRoutes } from "@/features/overview";
import { servicesRoutes } from "@/features/services";
import { staffRoutes } from "@/features/staff";
import { packagesRoutes } from "@/features/packages";
import NotFoundPage from "./pages/NotFoundPage";
import { AppShell } from "@/shared/layout/AppShell";
import { geographyRoutes } from "@/features/geography/routes";
import { inventoryMasterDataRoutes } from "@/features/inventory-master-data";
import { pricingRoutes } from "@/features/pricing";
import { boxesRoutes } from "@/features/boxes/routes";
import { usersRoutes } from "@/features/users";

export const router = createBrowserRouter([
  ...authRoutes,
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          ...overviewRoutes,
          ...servicesRoutes,
          ...staffRoutes,
          ...geographyRoutes,
          ...inventoryMasterDataRoutes,
          ...pricingRoutes,
          ...boxesRoutes,
          ...usersRoutes,
          ...packagesRoutes,
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);