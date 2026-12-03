/**
 * نماذج الواجهة للخدمات — بدون أي مفهوم نسخ (versions).
 * طبقة الـ API هي المسؤولة عن ربطها بالـ endpoints.
 */

export type ServiceComponentItem = {
  componentId: string;
  name?: string;
  sortOrder: number;
  isRequired: boolean;
};

export type ServiceSummary = {
  id: string;
  code: string;
  name: string;
  description: string;
  isActive: boolean;
  bookingMode?: string;
  /** غير متوفر دائماً بنتيجة القائمة. */
  componentsCount?: number;
};

export type ServiceDetail = ServiceSummary & {
  components: ServiceComponentItem[];
};

export type ServiceList = {
  data: ServiceSummary[];
  total: number;
};

export type ServiceListParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  isActive?: boolean;
};

export type CreateServiceInput = {
  code: string;
  name: string;
  description?: string;
  bookingMode?: string;
};

export type ServiceInfoInput = {
  name?: string;
  description?: string;
  isActive?: boolean;
};

export type ServiceContentInput = {
  bookingMode?: string;
  components: Array<{ componentId: string; sortOrder: number; isRequired: boolean }>;
};

export type ServiceCatalogComponent = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
};

export interface ServicesRepository {
  list(params?: ServiceListParams): Promise<ServiceList>;
  get(serviceId: string): Promise<ServiceDetail>;
  create(input: CreateServiceInput): Promise<ServiceSummary>;
  updateInfo(serviceId: string, input: ServiceInfoInput): Promise<ServiceSummary>;
  /** حفظ نمط الحجز والمكوّنات — الحفظ نهائي ومباشر. */
  saveContent(serviceId: string, input: ServiceContentInput): Promise<ServiceDetail>;
  components(search?: string): Promise<ServiceCatalogComponent[]>;
}
