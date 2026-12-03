import { useQuery } from "@tanstack/react-query";
import { fileQueryKeys } from "../api/files.api";
import { filesRepository } from "@/shared/config/filesDataSource";

/** Resolves an `imageFileId` into a FileView (with `viewUrl`). View URLs may be temporary, so keep the cache short. */
export const useFile = (fileId: string | null | undefined) =>
  useQuery({
    queryKey: fileQueryKeys.one(fileId ?? ""),
    queryFn: () => filesRepository.get(fileId as string),
    enabled: Boolean(fileId),
    staleTime: 5 * 60_000,
    retry: 1,
  });
