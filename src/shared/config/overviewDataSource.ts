import { mockOverviewApi } from "@/features/overview/api/overview.mock";
import { realOverviewApi } from "@/features/overview/api/overview.api";
import type { OverviewRepository } from "@/features/overview/api/overview.types";

export type OverviewDataSource = "mock" | "api";

/** Set VITE_OVERVIEW_DATA_SOURCE=api to use the real backend. Defaults to the isolated mock. */
export const overviewDataSource: OverviewDataSource =
  import.meta.env.VITE_OVERVIEW_DATA_SOURCE?.trim().toLowerCase() === "api" ? "api" : "mock";

export const overviewRepository: OverviewRepository = overviewDataSource === "api" ? realOverviewApi : mockOverviewApi;
