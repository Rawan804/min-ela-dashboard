import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { packageQueryKeys } from "../api/packages.api";
import { packagesRepository } from "@/shared/config/packagesDataSource";
import { FULL_MOVING_SERVICE_ID } from "@/shared/config/fullMovingService";
import type { EntityId } from "@/shared/api";
import type { PackageListParams } from "../api/packages.types";

/** Callers can only filter by status: the Full Moving `serviceId` is always applied here (ADM-023 `serviceId` filter). */
export type ScopedPackageParams = Omit<PackageListParams, "serviceId">;

const scoped = (params: ScopedPackageParams): PackageListParams => ({ ...params, serviceId: FULL_MOVING_SERVICE_ID });

export const usePackages = (params: ScopedPackageParams = {}) =>
  useQuery({
    queryKey: packageQueryKeys.list(scoped(params)),
    queryFn: () => packagesRepository.list(scoped(params)),
    enabled: Boolean(FULL_MOVING_SERVICE_ID),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });

/** The spec has no GET /admin/packages/{id}; one package is read from the (Full Moving) list. */
export const usePackage = (packageId: EntityId) =>
  useQuery({
    queryKey: packageQueryKeys.list(scoped({})),
    queryFn: () => packagesRepository.list(scoped({})),
    enabled: Boolean(FULL_MOVING_SERVICE_ID),
    staleTime: 30_000,
    select: (list) => list.data.find((p) => String(p.id) === String(packageId)) ?? null,
  });
