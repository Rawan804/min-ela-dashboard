import type { ServiceDto } from "@/features/services/api/services.types";

/**
 * Business rule: packages exist ONLY for the complete furniture-moving service ("Full Moving").
 *
 * The spec names the four services (Box Rental, Box Rental + Moving, Furniture Moving, Full Moving) and says
 * `slug` is fixed, but it does not list the slug values or the INTEGER ids. So the Full Moving service is located
 * in the (documented) GET /admin/services response, in this order:
 *   1. VITE_FULL_MOVING_SERVICE_ID   — explicit id, wins when set;
 *   2. VITE_FULL_MOVING_SERVICE_SLUG — slug, default "full-moving".
 * If neither matches, the Packages pages show an explicit error instead of listing packages of other services.
 */
const env = import.meta.env;

export const FULL_MOVING_SERVICE_ID: string | undefined = env.VITE_FULL_MOVING_SERVICE_ID?.trim() || undefined;
export const FULL_MOVING_SERVICE_SLUG: string = env.VITE_FULL_MOVING_SERVICE_SLUG?.trim() || "full-moving";

export function findFullMovingService(services: ServiceDto[]): ServiceDto | undefined {
  if (FULL_MOVING_SERVICE_ID) return services.find((s) => String(s.id) === FULL_MOVING_SERVICE_ID);
  return services.find((s) => s.slug === FULL_MOVING_SERVICE_SLUG);
}
