/**
 * MOCK DATA SOURCE — development only. Selected via VITE_SERVICES_DATA_SOURCE (default "mock").
 * Implements the same `ServicesRepository` as the real API; nothing outside this file knows it exists
 * except `shared/config/servicesDataSource.ts`. The sample values are placeholders, not seed data.
 */
import type { EntityId } from "@/shared/api";
import type {
  ServiceComponentDto,
  ServiceComponentPatch,
  ServiceDto,
  ServicePatch,
  ServicesRepository,
} from "./services.types";

let services: ServiceDto[] = [
  { id: 1, slug: "box-rental", nameAr: "تأجير الصناديق", nameEn: "Box Rental", description: "تأجير صناديق نقل مع التوصيل والاسترجاع.", displayOrder: 1, imageFileId: "mock-file-1", isActive: true },
  { id: 2, slug: "box-rental-moving", nameAr: "تأجير الصناديق مع النقل", nameEn: "Box Rental + Moving", description: "تأجير الصناديق وتعبئتها ثم نقلها إلى العنوان الجديد.", displayOrder: 2, imageFileId: "mock-file-2", isActive: true },
  { id: 3, slug: "furniture-moving", nameAr: "نقل الأثاث", nameEn: "Furniture Moving", description: "نقل الأثاث بين عنوانين بعدد رحلات محدد أو بعد معاينة.", displayOrder: 3, imageFileId: "mock-file-3", isActive: true },
  { id: 4, slug: "full-moving", nameAr: "النقل الكامل", nameEn: "Full Moving", description: "نقل كامل يشمل التغليف والفك والتركيب والترتيب.", displayOrder: 4, imageFileId: null, isActive: false },
];

let components: ServiceComponentDto[] = [
  { id: 1, code: "PACKING", nameAr: "التغليف", nameEn: "Packing", description: "تغليف الأغراض بواسطة الشركة." },
  { id: 2, code: "DISASSEMBLY", nameAr: "فك الأثاث", nameEn: "Disassembly", description: null },
  { id: 3, code: "ASSEMBLY", nameAr: "تركيب الأثاث", nameEn: "Assembly", description: null },
  { id: 4, code: "ARRANGEMENT", nameAr: "الترتيب", nameEn: "Arrangement", description: "ترتيب الأغراض في العنوان الجديد." },
];

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));
const same = (a: EntityId, b: EntityId) => String(a) === String(b);

export const mockServicesRepository: ServicesRepository = {
  async list() {
    await delay();
    return { data: services.map((s) => ({ ...s })), total: services.length };
  },

  async update(serviceId: EntityId, patch: ServicePatch) {
    await delay();
    const current = services.find((s) => same(s.id, serviceId));
    if (!current) throw new Error("تعذّر العثور على الخدمة.");
    const next = { ...current, ...patch } as ServiceDto;
    services = services.map((s) => (s === current ? next : s));
    return { ...next };
  },

  async listComponents() {
    await delay();
    return components.map((c) => ({ ...c }));
  },

  async updateComponent(componentId: EntityId, patch: ServiceComponentPatch) {
    await delay();
    const current = components.find((c) => same(c.id, componentId));
    if (!current) throw new Error("تعذّر العثور على المكوّن.");
    const next = { ...current, ...patch };
    components = components.map((c) => (c === current ? next : c));
    return { ...next };
  },
};
