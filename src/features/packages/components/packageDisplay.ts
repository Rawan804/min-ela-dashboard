import type { PackageDto, PropertyCategory } from "../api/packages.types";

export const CATEGORY_LABELS: Record<PropertyCategory, string> = { HOME: "سكني", OFFICE: "مكتبي" };

export const categoryLabel = (value: PackageDto["propertyCategory"]) => (value ? CATEGORY_LABELS[value] : "—");

const n = (value: number) => value.toLocaleString("ar-u-nu-latn");

/** Short list of what a package includes, built only from documented PackagePatch fields. */
export function inclusionSummary(p: PackageDto): string[] {
  const items: string[] = [];
  if (p.includedBoxes) items.push(`${n(p.includedBoxes)} صندوق`);
  if (p.includedTrips) items.push(`${n(p.includedTrips)} رحلة`);
  if (p.includedRentalDays) items.push(`${n(p.includedRentalDays)} يوم تأجير`);
  if (p.includesPacking) items.push("تغليف");
  if (p.includesDisassembly) items.push("فك");
  if (p.includesAssembly) items.push("تركيب");
  if (p.includesArrangement) items.push("ترتيب");
  if (p.inspectionRequired) items.push("معاينة مطلوبة");
  return items;
}

export function range(min?: number | null, max?: number | null, unit = ""): string {
  if (min == null && max == null) return "—";
  const u = unit ? ` ${unit}` : "";
  if (min != null && max != null) return `${n(min)} – ${n(max)}${u}`;
  return min != null ? `من ${n(min)}${u}` : `حتى ${n(max as number)}${u}`;
}
