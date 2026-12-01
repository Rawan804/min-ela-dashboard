/**
 * نماذج الواجهة للباقات — بدون أي مفهوم نسخ (versions).
 * الباقة = بيانات (اسم/وصف/ترتيب/تفعيل) + قرار لكل مكوّن خدمة (مشمول / غير مشمول).
 */

export type PackageDecision = "INCLUDED" | "EXCLUDED";

export type PackageComponentDecision = {
  serviceComponentId: string;
  name?: string;
  decision: PackageDecision;
};

export type PackageIssue = {
  code: string;
  severity: "ERROR" | "WARNING";
  message: string;
  serviceComponentId?: string | null;
};

export type PackageSummary = {
  id: string;
  code: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  /** غير متوفر دائماً بنتيجة القائمة. */
  includedCount?: number;
};

export type PackageDetail = PackageSummary & {
  components: PackageComponentDecision[];
  issues: PackageIssue[];
};

export type PackageList = { data: PackageSummary[]; total: number };

export type PackageListParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  isActive?: boolean;
};

export type CreatePackageInput = {
  code: string;
  name: string;
  description?: string;
  sortOrder?: number;
};

export type PackageSettingsInput = { sortOrder?: number; isActive?: boolean };

export type PackageContentInput = {
  name: string;
  description: string;
  components: Array<{ serviceComponentId: string; decision: PackageDecision }>;
};

export interface PackagesRepository {
  list(params?: PackageListParams): Promise<PackageList>;
  get(packageId: string): Promise<PackageDetail>;
  create(input: CreatePackageInput): Promise<PackageSummary>;
  updateSettings(packageId: string, input: PackageSettingsInput): Promise<PackageSummary>;
  /**
   * حفظ الاسم والوصف وقرارات المكوّنات — الحفظ نهائي ومباشر.
   * إذا وُجدت أخطاء مانعة (severity = ERROR) يُرمى Error برسالتها،
   * ويبقى المحتوى المعدّل محفوظاً وتظهر الأخطاء في صفحة الباقة.
   */
  saveContent(packageId: string, input: PackageContentInput): Promise<PackageDetail>;
}

/** Compatibility shape for the legacy package preview component. */
export type PackageFeatureCategory =
  | "packing"
  | "disassembly"
  | "transportation"
  | "assembly"
  | "unpacking";

export type PackageFeature = {
  label: string;
  included: boolean;
  category: PackageFeatureCategory;
};

export type MovingPackage = {
  code: string;
  name: string;
  description: string;
  status: "ACTIVE" | "INACTIVE";
  minHomeArea: number;
  maxHomeArea: number | null;
  boxQuantity: number;
  furniturePacking: boolean;
  fragileItemsPacking: boolean;
  fullPacking: boolean;
  bedroomDisassemblyCount: number | null;
  disassemblyAreas: Array<"BEDROOMS" | "LIVING_ROOM" | "KITCHEN" | "OTHER">;
  transportationIncluded: boolean;
  bedroomAssemblyCount: number | null;
  assemblyAreas: Array<"BEDROOMS" | "LIVING_ROOM" | "KITCHEN" | "OTHER">;
  unpackingIncluded: boolean;
  arrangingIncluded: boolean;
};
