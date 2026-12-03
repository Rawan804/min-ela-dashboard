import type { RouteObject } from "react-router-dom";
import { paths } from "@/app/navigation";
import GeographyPage from "./pages/GeographyPage";

// Needs `geography: "geography"` in `paths` (src/app/navigation).
export const geographyRoutes: RouteObject[] = [
  {
    path: paths.geography,
    Component: GeographyPage,
  },
];
