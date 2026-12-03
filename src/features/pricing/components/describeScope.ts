import type { PricingRefs, Rate } from "../types";

const nameOf = (rows: { id: number; name: string }[] | undefined, id?: number | null) =>
  id ? (rows?.find((row) => row.id === id)?.name ?? `#${id}`) : null;

export function describeScope(rate: Rate, refs?: PricingRefs) {
  const target =
    nameOf(refs?.packages, rate.packageId) ?? nameOf(refs?.services, rate.serviceId) ?? "كل الخدمات";
  const zone = nameOf(refs?.zones, rate.deliveryZoneId) ?? "كل المناطق";
  const component = nameOf(refs?.components, rate.componentId);
  return { target, zone, component };
}
