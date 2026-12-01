import { mockFilesApi } from "@/features/files/api/files.mock";
import { realFilesApi } from "@/features/files/api/files.api";
import type { FilesRepository } from "@/features/files/api/files.types";

/** Set VITE_FILES_DATA_SOURCE=api to use the real backend. Defaults to the isolated mock. */
export const filesDataSource: "mock" | "api" =
  import.meta.env.VITE_FILES_DATA_SOURCE?.trim().toLowerCase() === "api" ? "api" : "mock";

export const filesRepository: FilesRepository = filesDataSource === "api" ? realFilesApi : mockFilesApi;
