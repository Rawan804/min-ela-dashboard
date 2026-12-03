/**
 * Packages contract — API spec v1.1 §2 (ADM-023, ADM-024) and §10.1 `PackagePatch`.
 *
 *   GET   /admin/packages?serviceId&isActive     → Package[] (includes inactive)
 *   PATCH /admin/packages/{packageId}            body: PackagePatch + reason
 *
 * There is NO create / delete / versioning endpoint ("الباقات الأربع"; code and service are fixed;
 * no price inside a package). Sort order is `displayOrder` in the spec, not `sortOrder`.
 * The list takes no pagination or search parameters.
 *
 * NOTE: the spec names the `Package` response DTO without listing fields. Fields below are the
 * PackagePatch fields plus `id`, `code` and `serviceId`, which the spec calls fixed. The type of
 * `id` is not stated (INTEGER is the convention for catalog ids), so `EntityId` is used.
 */
import type { EntityId } from "@/shared/api";

/** package_property_category_enum (spec §11). */
export const PROPERTY_CATEGORIES = ["HOME", "OFFICE"] as const;
export type PropertyCategory = (typeof PROPERTY_CATEGORIES)[number];

export type PackageDto = {
  id: EntityId;
  code: string; // fixed
  serviceId: EntityId; // fixed
  nameAr: string;
  nameEn: string;
  description?: string | null;
  propertyCategory?: PropertyCategory | null;
  minAreaM2?: number | null;
  maxAreaM2?: number | null;
  minRooms?: number | null;
  maxRooms?: number | null;
  inspectionRequired?: boolean;
  includedBoxes?: number | null;
  includedTrips?: number | null;
  includedRentalDays?: number | null;
  includesPacking?: boolean;
  includesDisassembly?: boolean;
  includesAssembly?: boolean;
  includesArrangement?: boolean;
  displayOrder: number;
  imageFileId?: string | null;
  isActive: boolean;
};

/** PackagePatch: every field optional; code / serviceId / price are NOT editable. */
export type PackagePatch = {
  nameAr?: string;
  nameEn?: string;
  description?: string;
  propertyCategory?: PropertyCategory;
  minAreaM2?: number;
  maxAreaM2?: number;
  minRooms?: number;
  maxRooms?: number;
  inspectionRequired?: boolean;
  includedBoxes?: number;
  includedTrips?: number;
  includedRentalDays?: number;
  includesPacking?: boolean;
  includesDisassembly?: boolean;
  includesAssembly?: boolean;
  includesArrangement?: boolean;
  displayOrder?: number;
  imageFileId?: string;
  isActive?: boolean;
};

/** Full request body of PATCH: the spec lists `PackagePatch,reason` (reason has no `?`, so it is sent every time). */
export type UpdatePackageRequest = PackagePatch & { reason: string };

/** Query parameters of GET /admin/packages (spec ADM-023). */
export type PackageListParams = {
  serviceId?: EntityId;
  isActive?: boolean;
};

export type PackageList = { data: PackageDto[]; total: number };

export interface PackagesRepository {
  list(params?: PackageListParams): Promise<PackageList>;
  update(packageId: EntityId, request: UpdatePackageRequest): Promise<PackageDto>;
}
