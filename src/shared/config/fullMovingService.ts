import { packagesDataSource } from "./packagesDataSource";

/**
 * Business rule: packages exist ONLY for the Full Moving service (spec §Handbook F06 "Full Moving: packages + orders";
 * order payload: "Full Moving يتطلب packageId"). The spec does not publish that service's id or slug
 * (ids in examples are fixtures), so the id is configuration: VITE_FULL_MOVING_SERVICE_ID.
 * The mock data source has its own sample id. In "api" mode an unset id disables the Packages screens
 * with an explicit message instead of guessing.
 */
export const FULL_MOVING_SERVICE_ID: string | undefined =
  import.meta.env.VITE_FULL_MOVING_SERVICE_ID?.trim() || (packagesDataSource === "mock" ? "4" : undefined);
