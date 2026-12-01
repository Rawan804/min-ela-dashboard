import { axiosClient } from "@/shared/api";
import type { ApiPackage, ApiPackageListResponse, PackageVersion, PackageVersionSummary } from "@/shared/types";
import type {
  CreatePackageInput,
  PackageContentInput,
  PackageDetail,
  PackageListParams,
  PackageSettingsInput,
  PackageSummary,
  PackagesRepository,
} from "../types";

export const packageQueryKeys = {
  all: ["packages"] as const,
  lists: () => [...packageQueryKeys.all, "list"] as const,
  list: (params: PackageListParams = {}) => [...packageQueryKeys.lists(), params] as const,
  detail: (packageId: string) => [...packageQueryKeys.all, "detail", packageId] as const,
};

const toSummary = (item: ApiPackage, description = ""): PackageSummary => ({
  id: item.id,
  code: item.code,
  name: item.publishedVersion?.name ?? item.code,
  description,
  sortOrder: item.sortOrder,
  isActive: item.isActive,
});

const base = (packageId: string) => `/admin/packages/${encodeURIComponent(packageId)}`;
const versionUrl = (versionId: string) => `/admin/package-versions/${encodeURIComponent(versionId)}`;

/*
 * مفهوم النسخ مخفي عن الواجهات؛ "احفظ" = مسودة ← تعديل ← فحص ← نشر.
 * عند إلغاء النسخ بالباك-إند يُعدَّل هذا الملف فقط.
 */

async function listVersions(packageId: string): Promise<PackageVersionSummary[]> {
  const response = await axiosClient.get<{ data: PackageVersionSummary[] }>(`${base(packageId)}/versions`);
  return response.data.data;
}

async function getVersion(versionId: string): Promise<PackageVersion> {
  const response = await axiosClient.get<PackageVersion>(versionUrl(versionId));
  return response.data;
}

const toDetail = (item: ApiPackage, version: PackageVersion | null): PackageDetail => ({
  ...toSummary(item, version?.description ?? ""),
  name: version?.name ?? item.publishedVersion?.name ?? item.code,
  includedCount: version?.components.filter((c) => c.decision === "INCLUDED").length ?? 0,
  components: (version?.components ?? []).map((c) => ({
    serviceComponentId: c.serviceComponentId,
    name: c.name,
    decision: c.decision,
  })),
  issues: version?.issues ?? [],
});

async function readDetail(packageId: string): Promise<PackageDetail> {
  const response = await axiosClient.get<ApiPackage>(base(packageId));
  const versions = await listVersions(packageId);
  const current = versions.find((v) => v.status === "DRAFT") ?? versions.find((v) => v.status === "PUBLISHED");
  return toDetail(response.data, current ? await getVersion(current.id) : null);
}

export const realPackagesApi: PackagesRepository = {
  async list(params: PackageListParams = {}) {
    const response = await axiosClient.get<ApiPackageListResponse>("/admin/packages", { params });
    const items = response.data.data ?? [];
    return { data: items.map((item) => toSummary(item)), total: response.data.meta?.total ?? items.length };
  },

  get: readDetail,

  async create(input: CreatePackageInput) {
    const response = await axiosClient.post<{ package: ApiPackage }>("/admin/packages", input);
    return toSummary(response.data.package, input.description ?? "");
  },

  async updateSettings(packageId: string, input: PackageSettingsInput) {
    const response = await axiosClient.patch<ApiPackage>(base(packageId), input);
    return toSummary(response.data);
  },

  async saveContent(packageId: string, input: PackageContentInput) {
    const versions = await listVersions(packageId);
    let draftId = versions.find((v) => v.status === "DRAFT")?.id;

    if (!draftId) {
      const published = versions.find((v) => v.status === "PUBLISHED");
      const created = await axiosClient.post<PackageVersion>(`${base(packageId)}/versions`, {
        copyFromVersionId: published?.id ?? null,
      });
      draftId = created.data.id;
    }

    await axiosClient.patch(versionUrl(draftId), { name: input.name, description: input.description });
    await axiosClient.put(`${versionUrl(draftId)}/components`, { components: input.components });

    const checked = await getVersion(draftId);
    const errors = checked.issues.filter((issue) => issue.severity === "ERROR");
    if (errors.length > 0) {
      throw new Error(`لم تُعتمد التغييرات: ${errors.map((issue) => issue.message).join(" • ")}`);
    }

    await axiosClient.post(`${versionUrl(draftId)}/publish`, {});
    return readDetail(packageId);
  },
};
