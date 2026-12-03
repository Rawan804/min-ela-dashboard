import { mockServicesRepository } from "@/features/services/api/services.mock";
import { realServicesApi } from "@/features/services/api/services.api";
import type { ServicesRepository } from "@/features/services/api/services.types";

export type ServicesDataSource = "mock" | "api";

/** Set VITE_SERVICES_DATA_SOURCE=api to use the real backend. Defaults to the isolated mock. */
export const servicesDataSource: ServicesDataSource =
  import.meta.env.VITE_SERVICES_DATA_SOURCE?.trim().toLowerCase() === "api" ? "api" : "mock";

export const servicesRepository: ServicesRepository =
  servicesDataSource === "api" ? realServicesApi : mockServicesRepository;
