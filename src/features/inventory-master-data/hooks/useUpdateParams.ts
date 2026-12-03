import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

/** Filters, page and tab live in the URL. `null` or "" removes a param. */
export function useUpdateParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const updateParams = useCallback(
    (patch: Record<string, string | null>) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(patch)) {
            if (value === null || value === "") next.delete(key);
            else next.set(key, value);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );
  return { searchParams, updateParams };
}
