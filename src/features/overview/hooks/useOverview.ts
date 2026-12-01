import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { overviewQueryKeys } from "../api/overview.api";
import { BOX_STATUSES, ORDER_STATUSES, STAFF_ROLES, type BoxStatus, type OrderRow, type OrderStatus, type StaffRole } from "../api/overview.types";
import { overviewRepository } from "@/shared/config/overviewDataSource";
import { serviceQueryKeys } from "@/features/services/api/services.api";
import { packageQueryKeys } from "@/features/packages/api/packages.api";

const STALE = 60_000;

type Result<T> = { data?: T; isSuccess: boolean; isError: boolean; error: unknown; refetch: () => unknown };

/** Collapses N count queries into one state: values exist only when every query succeeded (no partial totals). */
function collect<K extends string, V>(keys: readonly K[], results: Result<V>[]) {
  const failed = results.find((r) => r.isError);
  const ready = results.length > 0 && results.every((r) => r.isSuccess);
  return {
    counts: ready ? (Object.fromEntries(keys.map((k, i) => [k, results[i].data as V])) as Record<K, V>) : undefined,
    isLoading: !failed && !ready,
    isError: Boolean(failed),
    error: failed?.error ?? null,
    refetch: () => results.forEach((r) => void r.refetch()),
  };
}

const sum = (counts?: Record<string, number>) => (counts ? Object.values(counts).reduce((a, b) => a + b, 0) : undefined);

/** ADM-049: one count per documented order status (their sum is the total; the same numbers feed the chart). */
export function useOrderStatusCounts() {
  return useQueries({
    queries: ORDER_STATUSES.map((status) => ({
      queryKey: overviewQueryKeys.orders({ status }),
      queryFn: () => overviewRepository.countOrders({ status }),
      staleTime: STALE,
      retry: 1,
    })),
    combine: (results) => {
      const c = collect<OrderStatus, number>(ORDER_STATUSES, results);
      return { ...c, total: sum(c.counts) };
    },
  });
}

/** Statuses that are waiting on someone, i.e. the orders worth a look. Decided from order_status_enum names. */
export const ATTENTION_STATUSES = ["AWAITING_INSPECTION", "AWAITING_APPROVAL", "RETURN_INSPECTION"] as const satisfies readonly OrderStatus[];
const ATTENTION_LIMIT = 5;

/** ADM-049 rows for each attention status (read-only list; newest first by `updatedAt` when present). */
export function useAttentionOrders() {
  return useQueries({
    queries: ATTENTION_STATUSES.map((status) => ({
      queryKey: overviewQueryKeys.attention(status),
      queryFn: () => overviewRepository.listOrders({ status, limit: ATTENTION_LIMIT }),
      staleTime: STALE,
      retry: 1,
    })),
    combine: (results) => {
      const c = collect<string, { items: OrderRow[]; total: number }>(ATTENTION_STATUSES, results);
      const rows = c.counts
        ? Object.values(c.counts).flatMap((p) => p.items).sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
        : undefined;
      return { rows, isLoading: c.isLoading, isError: c.isError, error: c.error, refetch: c.refetch };
    },
  });
}

/** INV-003: one count per documented box status. */
export function useBoxStatusCounts() {
  return useQueries({
    queries: BOX_STATUSES.map((status) => ({
      queryKey: overviewQueryKeys.boxes(status),
      queryFn: () => overviewRepository.countBoxes({ status }),
      staleTime: STALE,
      retry: 1,
    })),
    combine: (results) => {
      const c = collect<BoxStatus, number>(BOX_STATUSES, results);
      return { ...c, total: sum(c.counts) };
    },
  });
}

/** ADM-001: active accounts per non-customer role; their sum is the employee count. */
export function useStaffCounts() {
  return useQueries({
    queries: STAFF_ROLES.map((role) => ({
      queryKey: overviewQueryKeys.staff(role, "ACTIVE"),
      queryFn: () => overviewRepository.countUsers({ role, status: "ACTIVE" }),
      staleTime: STALE,
      retry: 1,
    })),
    combine: (results) => {
      const c = collect<StaffRole, number>(STAFF_ROLES, results);
      return { ...c, total: sum(c.counts) };
    },
  });
}

export function useRefreshOverview() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: overviewQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: serviceQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: packageQueryKeys.all }),
    ]);
}
