/**
 * Dashboard metrics, composed from the `OverviewRepository` (mock or real — same code path).
 * Every number is a count or a list returned by documented endpoints; nothing is estimated.
 */
import { ATTENTION_STATUSES } from "../lib/orderStatus";
import type { RangeBuckets } from "../lib/range";
import { toOffsetIso } from "../lib/range";
import type { EntityId } from "@/shared/api";
import {
  ORDER_STATUSES,
  type AttentionGroup,
  type DateRange,
  type OrderStatus,
  type OverviewRepository,
  type ReadinessItem,
  type ServiceOrdersPoint,
  type TrendPoint,
} from "./overview.types";

export const toDateRange = ({ from, to }: Pick<RangeBuckets, "from" | "to">): DateRange => ({
  from: toOffsetIso(from),
  to: toOffsetIso(to),
});

/** Orders of the period by their current status (one count request per documented status). */
export async function getOrderStatusCounts(repo: OverviewRepository, range: DateRange): Promise<Record<OrderStatus, number>> {
  const entries = await Promise.all(
    ORDER_STATUSES.map(async (status) => [status, await repo.countOrders({ status, ...range })] as const),
  );
  return Object.fromEntries(entries) as Record<OrderStatus, number>;
}

/** Orders of the period per service (one count request per service id). */
export async function getOrdersByService(
  repo: OverviewRepository,
  range: DateRange,
  services: Array<{ id: EntityId; name: string }>,
): Promise<ServiceOrdersPoint[]> {
  return Promise.all(
    services.map(async (s) => ({ serviceId: s.id, name: s.name, count: await repo.countOrders({ serviceId: s.id, ...range }) })),
  );
}

/** Orders per time bucket, through the documented `from` / `to` filters. */
export async function getOrdersTrend(repo: OverviewRepository, buckets: RangeBuckets["buckets"]): Promise<TrendPoint[]> {
  return Promise.all(
    buckets.map(async ({ start, end }) => {
      const [from, to] = [toOffsetIso(start), toOffsetIso(end)];
      return { start: from, end: to, count: await repo.countOrders({ from, to }) };
    }),
  );
}

/** Orders sitting in a status that waits for a step, with a short sample of each (no date filter: it is the live backlog). */
export async function getAttentionOrders(repo: OverviewRepository, sampleSize = 5): Promise<AttentionGroup[]> {
  return Promise.all(
    ATTENTION_STATUSES.map(async (status) => {
      const page = await repo.listOrders({ status, limit: sampleSize });
      return { status, total: page.total, rows: page.data };
    }),
  );
}

/** Active resources out of all registered resources. */
export async function getResourceReadiness(repo: OverviewRepository): Promise<ReadinessItem[]> {
  const [vehiclesReady, vehicles, teamsReady, teams, warehousesReady, warehouses] = await Promise.all([
    repo.countVehicles({ status: "ACTIVE" }),
    repo.countVehicles(),
    repo.countTeams({ isActive: true }),
    repo.countTeams(),
    repo.countWarehouses({ isActive: true }),
    repo.countWarehouses(),
  ]);
  return [
    { key: "vehicles", ready: vehiclesReady, total: vehicles },
    { key: "teams", ready: teamsReady, total: teams },
    { key: "warehouses", ready: warehousesReady, total: warehouses },
  ];
}
