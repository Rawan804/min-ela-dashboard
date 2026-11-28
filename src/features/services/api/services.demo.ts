import type {
  DemoService as Service,
  DemoServiceInput as ServiceInput,
  ServiceStatus,
} from "@/shared/types";
import { setUploadedServiceImage } from "./serviceImages.demo";

let services: Service[] = [
  {
    id: "demo-service-001",
    name: "تأجير صناديق التعبئة",
    description: "صناديق متينة بمقاسات متعددة لتجهيز أغراض المنزل قبل النقل.",
    status: "ACTIVE",
    createdAt: "2026-10-12T09:00:00Z",
    updatedAt: "2026-11-18T10:15:00Z",
  },
  {
    id: "demo-service-002",
    name: "النقل المنزلي",
    description: "نقل الأثاث والمقتنيات بعناية بين العناوين المحددة.",
    status: "ACTIVE",
    createdAt: "2026-09-05T12:30:00Z",
    updatedAt: "2026-11-20T08:40:00Z",
  },
  {
    id: "demo-service-003",
    name: "التغليف الاحترافي",
    description: "تجهيز الأثاث والأغراض الحساسة بمواد تغليف مناسبة.",
    status: "ACTIVE",
    createdAt: "2026-09-19T08:00:00Z",
    updatedAt: "2026-11-15T13:20:00Z",
  },
  {
    id: "demo-service-004",
    name: "التخزين المؤقت",
    description: "حلول تخزين مرنة للأثاث والصناديق لفترات قصيرة.",
    status: "ACTIVE",
    createdAt: "2026-10-02T10:00:00Z",
    updatedAt: "2026-11-10T09:05:00Z",
  },
  {
    id: "demo-service-005",
    name: "نقل المكاتب",
    description: "تنسيق نقل المكاتب ومستلزمات العمل خارج أوقات الدوام.",
    status: "INACTIVE",
    createdAt: "2026-08-14T11:00:00Z",
    updatedAt: "2026-10-30T16:10:00Z",
  },
  {
    id: "demo-service-006",
    name: "خدمة ترتيب الأثاث",
    description: "إعادة ترتيب الأثاث في الموقع الجديد بعد اكتمال النقل.",
    status: "INACTIVE",
    createdAt: "2026-07-22T14:00:00Z",
    updatedAt: "2026-10-18T09:30:00Z",
  },
];

const wait = () => new Promise((resolve) => setTimeout(resolve, 180));
const copy = (service: Service): Service => ({ ...service });

export const demoServicesApi = {
  async list(): Promise<Service[]> {
    await wait();
    return services.map(copy);
  },

  async get(id: string): Promise<Service> {
    await wait();
    const service = services.find((item) => item.id === id);
    if (!service) throw new Error("تعذّر العثور على الخدمة.");
    return copy(service);
  },

  async create(input: ServiceInput, image?: string | null): Promise<void> {
    await wait();
    const now = new Date().toISOString();
    const id = `demo-service-${crypto.randomUUID()}`;
    services = [
      {
        ...input,
        id,
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
      },
      ...services,
    ];
    if (image) setUploadedServiceImage(id, image);
  },

  async update(id: string, input: ServiceInput, image?: string | null): Promise<void> {
    await wait();
    if (!services.some((service) => service.id === id)) {
      throw new Error("تعذّر العثور على الخدمة.");
    }
    const now = new Date().toISOString();
    services = services.map((service) =>
      service.id === id ? { ...service, ...input, updatedAt: now } : service,
    );
    if (image !== undefined) setUploadedServiceImage(id, image);
  },

  async updateStatus(id: string, status: ServiceStatus): Promise<void> {
    await wait();
    if (!services.some((service) => service.id === id)) {
      throw new Error("تعذّر العثور على الخدمة.");
    }
    services = services.map((service) =>
      service.id === id ? { ...service, status, updatedAt: new Date().toISOString() } : service,
    );
  },

  async delete(id: string): Promise<void> {
    await wait();
    if (!services.some((service) => service.id === id)) {
      throw new Error("تعذّر العثور على الخدمة.");
    }
    services = services.filter((service) => service.id !== id);
    setUploadedServiceImage(id, null);
  },
};
