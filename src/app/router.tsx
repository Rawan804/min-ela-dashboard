import { createBrowserRouter } from "react-router-dom";
import { authRoutes, RequireAuth } from "@/features/auth";
import { overviewRoutes } from "@/features/overview";
import { servicesRoutes } from "@/features/services";
import NotFoundPage from "./pages/NotFoundPage";
import { AppShell } from "@/shared/layout/AppShell";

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
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);