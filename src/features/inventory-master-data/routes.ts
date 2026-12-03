import type { RouteObject } from "react-router-dom";
import { paths } from "@/app/navigation";
import InventoryMasterDataPage from "./pages/InventoryMasterDataPage";

export const inventoryMasterDataRoutes: RouteObject[] = [
  { path: paths.inventory, Component: InventoryMasterDataPage },
];
