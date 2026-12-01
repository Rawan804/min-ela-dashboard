/**
 * MOCK DATA SOURCE — development only. Selected via VITE_PACKAGES_DATA_SOURCE (default "mock").
 * Implements the same `PackagesRepository` as the real API. Sample values are placeholders, not seed data.
 */
import type { EntityId } from "@/shared/api";
import type { PackageDto, PackageListParams, PackagesRepository, UpdatePackageRequest } from "./packages.types";

const base = {
  inspectionRequired: false,
  includedBoxes: 0,
  includedTrips: 0,
  includedRentalDays: 0,
  includesPacking: false,
  includesDisassembly: false,
  includesAssembly: false,
  includesArrangement: false,
} as const;

let packages: PackageDto[] = [
  { ...base, imageFileId: "mock-file-2", id: 1, code: "FULL_STUDIO", serviceId: 4, nameAr: "باقة الاستوديو", nameEn: "Studio", description: "نقل كامل لشقة صغيرة مع تغليف أساسي.", propertyCategory: "HOME", minAreaM2: 0, maxAreaM2: 90, minRooms: 1, maxRooms: 2, includedBoxes: 30, includedRentalDays: 14, displayOrder: 1, isActive: true },
  { ...base, imageFileId: "mock-file-3", id: 2, code: "FULL_FAMILY", serviceId: 4, nameAr: "باقة العائلة", nameEn: "Family", description: "نقل كامل لمنزل عائلي مع التغليف والترتيب.", propertyCategory: "HOME", minAreaM2: 91, maxAreaM2: 180, minRooms: 3, maxRooms: 4, includedBoxes: 80, includedTrips: 1, includedRentalDays: 21, includesPacking: true, displayOrder: 2, isActive: true },
  { ...base, imageFileId: "mock-file-4", id: 3, code: "FULL_OFFICE", serviceId: 4, nameAr: "نقل المكاتب الكامل", nameEn: "Full Office", description: null, propertyCategory: "OFFICE", minAreaM2: 20, maxAreaM2: 200, minRooms: 1, maxRooms: 8, inspectionRequired: true, includedTrips: 2, includesDisassembly: true, includesAssembly: true, displayOrder: 3, isActive: true },
  { ...base, imageFileId: "mock-file-5", id: 4, code: "FULL_PREMIUM", serviceId: 4, nameAr: "النقل الكامل المميز", nameEn: "Full Premium", description: "تغليف وفك وتركيب وترتيب كامل.", propertyCategory: "HOME", minAreaM2: 120, maxAreaM2: 400, minRooms: 3, maxRooms: 8, inspectionRequired: true, includedBoxes: 150, includedTrips: 3, includedRentalDays: 30, includesPacking: true, includesDisassembly: true, includesAssembly: true, includesArrangement: true, displayOrder: 4, isActive: false },
];

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));
const same = (a: EntityId, b: EntityId) => String(a) === String(b);

export const mockPackagesRepository: PackagesRepository = {
  async list(params: PackageListParams = {}) {
    await delay();
    const data = packages
      .filter((p) => params.serviceId === undefined || same(p.serviceId, params.serviceId))
      .filter((p) => params.isActive === undefined || p.isActive === params.isActive)
      .map((p) => ({ ...p }));
    return { data, total: data.length };
  },

  async update(packageId: EntityId, request: UpdatePackageRequest) {
    await delay();
    const current = packages.find((p) => same(p.id, packageId));
    if (!current) throw new Error("تعذّر العثور على الباقة.");
    const { reason: _reason, ...patch } = request;
    void _reason;
    const next = { ...current, ...patch } as PackageDto;
    packages = packages.map((p) => (p === current ? next : p));
    return { ...next };
  },
};
