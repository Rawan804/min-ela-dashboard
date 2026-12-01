/**
 * Services contract — API spec v1.1 §2 (ADM-019..ADM-022) and §10.1.
 *
 * Documented operations only:
 *   GET   /admin/services                       (no query params, no pagination)
 *   PATCH /admin/services/{serviceId}           (nameAr?, nameEn?, description?, displayOrder?, imageFileId?, isActive?)
 *   GET   /admin/service-components             (no query params)
 *   PATCH /admin/service-components/{componentId} (nameAr?, nameEn?, description?)
 *
 * There is NO create / delete / versioning / publish endpoint: the four services are fixed
 * (spec ADM-020: "slug ثابت؛ لا إنشاء منطق خدمة").
 *
 * NOTE: the spec names the response DTOs (`Service`, `Component`) but does not list their fields.
 * The fields below are taken from the documented PATCH inputs plus `id`/`slug`/`code`, which the
 * spec mentions as fixed identifiers. Confirm against the OpenAPI file before freeze.
 */
import type { EntityId } from "@/shared/api";

export type ServiceDto = {
  id: EntityId; // INTEGER per §9.1
  slug?: string; // fixed, read-only
  nameAr: string;
  nameEn: string;
  description?: string | null;
  displayOrder: number;
  imageFileId?: string | null;
  isActive: boolean;
};

/** Body of PATCH /admin/services/{serviceId}. Every field optional. */
export type ServicePatch = {
  nameAr?: string;
  nameEn?: string;
  description?: string;
  displayOrder?: number;
  imageFileId?: string;
  isActive?: boolean;
};

export type ServiceComponentDto = {
  id: EntityId;
  code: string; // fixed, read-only
  nameAr: string;
  nameEn: string;
  description?: string | null;
};

/** Body of PATCH /admin/service-components/{componentId}. */
export type ServiceComponentPatch = {
  nameAr?: string;
  nameEn?: string;
  description?: string;
};

export type ServiceList = { data: ServiceDto[]; total: number };

/** The single seam between UI and data. `realServicesApi` and the mock both implement it. */
export interface ServicesRepository {
  list(): Promise<ServiceList>;
  update(serviceId: EntityId, patch: ServicePatch): Promise<ServiceDto>;
  listComponents(): Promise<ServiceComponentDto[]>;
  updateComponent(componentId: EntityId, patch: ServiceComponentPatch): Promise<ServiceComponentDto>;
}
