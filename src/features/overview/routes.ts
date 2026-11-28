import type { RouteObject } from "react-router-dom";
import OverviewPage from "./pages/OverviewPage";

export const overviewRoutes: RouteObject[] = [
  { index: true, Component: OverviewPage },
];
