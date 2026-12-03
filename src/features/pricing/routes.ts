import type { RouteObject } from "react-router-dom";
import { paths } from "@/app/navigation";
import PricingPage from "./pages/PricingPage";

// Needs `pricing: "pricing"` in `paths` (src/app/navigation).
export const pricingRoutes: RouteObject[] = [{ path: paths.pricing, Component: PricingPage }];
