import { mockPackagesRepository } from "@/features/packages/api/packages.mock";
import { realPackagesApi } from "@/features/packages/api/packages.api";
import type { PackagesRepository } from "@/features/packages/api/packages.types";

export type PackagesDataSource = "mock" | "api";

/** Set VITE_PACKAGES_DATA_SOURCE=api to use the real backend. Defaults to the isolated mock. */
export const packagesDataSource: PackagesDataSource =
  import.meta.env.VITE_PACKAGES_DATA_SOURCE?.trim().toLowerCase() === "api" ? "api" : "mock";

export const packagesRepository: PackagesRepository =
  packagesDataSource === "api" ? realPackagesApi : mockPackagesRepository;
