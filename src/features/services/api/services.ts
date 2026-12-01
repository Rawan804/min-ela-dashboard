import { axiosClient } from "@/shared/api";
import type {
  Service,
  ServiceComponent,
  ServiceListResponse,
  ServiceVersion,
  ServiceVersionSummary,
} from "@/shared/types";
import type {
  CreateServiceInput,
  ServiceCatalogComponent,
  ServiceContentInput,
  ServiceDetail,
  ServiceInfoInput,
  ServiceListParams,
  ServiceSummary,
  ServicesRepository,
} from "../types";

export const serviceQueryKeys = {
  all: ["services"] as const,
  lists: () => [...serviceQueryKeys.all, "list"] as const,
  list: (params: ServiceListParams = {}) => [...serviceQueryKeys.lists(), params] as const,
  detail: (serviceId: string) => [...serviceQueryKeys.all, "detail", serviceId] as const,
  components: () => [...serviceQueryKeys.all, "components"] as const,
};

const toSummary = (service: Service): ServiceSummary => ({
  id: service.id ?? "",
  code: service.code ?? "",
  name: service.name ?? "",
  description: service.description ?? "",
  isActive: Boolean(service.isActive),
  bookingMode: service.publishedVersion?.bookingMode,
});

const base = (serviceId: string) => `/admin/services/${encodeURIComponent(serviceId)}`;
const versionUrl = (versionId: string) => `/admin/service-versions/${encodeURIComponent(versionId)}`;

/*
 * ─────────────────────────────────────────────────────────────
 *  مفهوم النسخ (DRAFT / PUBLISHED) مخفي بالكامل عن الواجهات.
 *  الباك-إند الحالي ما زال يعرّف النسخ، فهالطبقة بتترجم "احفظ" إلى:
 *  مسودة ← تعديل ← نشر. عندما يُلغى المفهوم بالباك-إند يُعدَّل هذا
 *  الملف فقط (والـ ServicesRepository يبقى كما هو).
 * ─────────────────────────────────────────────────────────────
 */

async function listVersions(serviceId: string): Promise<ServiceVersionSummary[]> {
  const response = await axiosClient.get<{ data: ServiceVersionSummary[] }>(`${base(serviceId)}/versions`);
  return response.data.data;
}

/** النسخة المعروضة للمستخدم: المسودة المفتوحة إن وُجدت وإلا المنشورة. */
async function workingVersion(serviceId: string): Promise<ServiceVersion | null> {
  const versions = await listVersions(serviceId);
  const current = versions.find((v) => v.status === "DRAFT") ?? versions.find((v) => v.status === "PUBLISHED");
  if (!current) return null;
  const response = await axiosClient.get<ServiceVersion>(versionUrl(current.id));
  return response.data;
}

async function publishInitialVersion(serviceId: string) {
  const versions = await listVersions(serviceId);
  const draft = versions.find((v) => v.status === "DRAFT");
  if (draft) await axiosClient.post(`${versionUrl(draft.id)}/publish`, {});
}

export const realServicesApi: ServicesRepository = {
  async list(params: ServiceListParams = {}) {
    const response = await axiosClient.get<ServiceListResponse>("/admin/services", { params });
    const items = response.data.data ?? [];
    return {
      data: items.map(toSummary),
      total: response.data.meta?.total ?? items.length,
    };
  },

  async get(serviceId: string): Promise<ServiceDetail> {
    // لا يوجد GET لخدمة واحدة بالسويغر الحالي، فنقرأها من القائمة.
    const response = await axiosClient.get<ServiceListResponse>("/admin/services", {
      params: { page: 1, pageSize: 100 },
    });
    const found = (response.data.data ?? []).find((item) => item.id === serviceId);
    if (!found) throw new Error("تعذّر العثور على الخدمة.");

    const version = await workingVersion(serviceId);
    return {
      ...toSummary(found),
      bookingMode: version?.bookingMode ?? found.publishedVersion?.bookingMode,
      componentsCount: version?.components.length ?? 0,
      components: (version?.components ?? [])
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((c) => ({ componentId: c.componentId, name: c.name, sortOrder: c.sortOrder, isRequired: c.isRequired })),
    };
  },

  async create(input: CreateServiceInput) {
    const response = await axiosClient.post<{ service: Service }>("/admin/services", input);
    // تُنشأ الخدمة بمسودة فارغة؛ ننشرها مباشرة حتى يمكن تفعيل الخدمة لاحقاً.
    try {
      if (response.data.service.id) await publishInitialVersion(response.data.service.id);
    } catch {
      // فشل النشر الأولي لا يمنع إنشاء الخدمة؛ يُعاد عند أول حفظ للمكوّنات.
    }
    return toSummary(response.data.service);
  },

  async updateInfo(serviceId: string, input: ServiceInfoInput) {
    const response = await axiosClient.patch<Service>(base(serviceId), input);
    return toSummary(response.data);
  },

  async saveContent(serviceId: string, input: ServiceContentInput) {
    const versions = await listVersions(serviceId);
    let draftId = versions.find((v) => v.status === "DRAFT")?.id;

    if (!draftId) {
      const published = versions.find((v) => v.status === "PUBLISHED");
      const created = await axiosClient.post<ServiceVersion>(`${base(serviceId)}/versions`, {
        copyFromVersionId: published?.id ?? null,
      });
      draftId = created.data.id;
    }

    if (input.bookingMode !== undefined) {
      await axiosClient.patch(versionUrl(draftId), { bookingMode: input.bookingMode });
    }
    await axiosClient.put(`${versionUrl(draftId)}/components`, { components: input.components });
    await axiosClient.post(`${versionUrl(draftId)}/publish`, {});

    return realServicesApi.get(serviceId);
  },

  async components(search = ""): Promise<ServiceCatalogComponent[]> {
    const response = await axiosClient.get<{ data: ServiceComponent[] }>("/admin/service-components", {
      params: search ? { search } : undefined,
    });
    return response.data.data;
  },
};
