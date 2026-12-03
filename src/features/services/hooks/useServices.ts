import { useQuery } from "@tanstack/react-query";
import { serviceQueryKeys } from "../api/services.api";
import { servicesRepository } from "@/shared/config/servicesDataSource";
import type { EntityId } from "@/shared/api";

/** The list endpoint takes no parameters; search/status filtering is done client-side by the page. */
export const useServices = () =>
  useQuery({
    queryKey: serviceQueryKeys.list(),
    queryFn: () => servicesRepository.list(),
    staleTime: 60_000,
  });

/**
 * The spec has no GET /admin/services/{id}, so a single service is read from the cached list.
 * `data` is `undefined` until loaded and `null` when the id isn't in the list.
 */
export const useService = (serviceId: EntityId) =>
  useQuery({
    queryKey: serviceQueryKeys.list(),
    queryFn: () => servicesRepository.list(),
    staleTime: 60_000,
    select: (list) => list.data.find((s) => String(s.id) === String(serviceId)) ?? null,
  });

export const useServiceComponents = () =>
  useQuery({
    queryKey: serviceQueryKeys.components(),
    queryFn: () => servicesRepository.listComponents(),
    staleTime: 5 * 60_000,
  });
