import type { MovingPackage, PackageFeature } from "./types";

const packageFurnitureAreas: Record<MovingPackage["disassemblyAreas"][number], string> = {
  BEDROOMS: "غرف النوم",
  LIVING_ROOM: "غرفة المعيشة",
  KITCHEN: "المطبخ",
  OTHER: "قطع أخرى",
};

export function getPackageFeatures(item: MovingPackage): PackageFeature[] {
  return [
    { label: "تغليف الأثاث", included: item.furniturePacking, category: "packing" },
    { label: "تغليف القطع القابلة للكسر", included: item.fragileItemsPacking, category: "packing" },
    { label: "تغليف كامل", included: item.fullPacking, category: "packing" },
    ...(["BEDROOMS", "LIVING_ROOM", "KITCHEN", "OTHER"] as const).map((area) => ({
      label: area === "BEDROOMS" && item.bedroomDisassemblyCount !== null
        ? `فك ${item.bedroomDisassemblyCount} ${item.bedroomDisassemblyCount === 1 ? "غرفة نوم" : "غرف نوم"}`
        : area === "BEDROOMS"
          ? "فك جميع غرف النوم"
          : `فك ${packageFurnitureAreas[area]}`,
      included: item.disassemblyAreas.includes(area),
      category: "disassembly" as const,
    })),
    { label: "نقل الأثاث والصناديق", included: item.transportationIncluded, category: "transportation" },
    ...(["BEDROOMS", "LIVING_ROOM", "KITCHEN", "OTHER"] as const).map((area) => ({
      label: area === "BEDROOMS" && item.bedroomAssemblyCount !== null
        ? `تركيب ${item.bedroomAssemblyCount} ${item.bedroomAssemblyCount === 1 ? "غرفة نوم" : "غرف نوم"}`
        : area === "BEDROOMS"
          ? "تركيب جميع غرف النوم"
          : `تركيب ${packageFurnitureAreas[area]}`,
      included: item.assemblyAreas.includes(area),
      category: "assembly" as const,
    })),
    { label: "فك وتفريغ الصناديق", included: item.unpackingIncluded, category: "unpacking" },
    { label: "ترتيب الأغراض في المنزل الجديد", included: item.arrangingIncluded, category: "unpacking" },
  ];
}
