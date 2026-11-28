export const serviceStatuses = ["ACTIVE", "INACTIVE"] as const;
export type ServiceStatus = (typeof serviceStatuses)[number];

export const pricingStatuses = ["SCHEDULED", "ACTIVE", "EXPIRED", "INACTIVE"] as const;
export type PricingStatus = (typeof pricingStatuses)[number];

export const boxStatuses = [
  "AVAILABLE",
  "ASSIGNED",
  "DELIVERED",
  "PENDING_INSPECTION",
  "MISSING",
  "DAMAGED",
  "UNDER_MAINTENANCE",
  "RETIRED",
] as const;
export type BoxStatus = (typeof boxStatuses)[number];

export const retirementRequestStatuses = ["PENDING", "APPROVED", "REJECTED"] as const;
export type RetirementRequestStatus = (typeof retirementRequestStatuses)[number];
export type RetirementDecision = "APPROVE" | "REJECT";

export type Pagination = {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
};

export type PaginationQuery = {
  page?: number;
  limit?: number;
};

export type Service = {
  id?: string;
  name?: string;
  description?: string;
  status?: ServiceStatus;
  createdAt?: string;
  updatedAt?: string;
};

export type ServiceListResponse = {
  data?: Service[];
  pagination?: Pagination;
};

export type ServiceListQuery = PaginationQuery & {
  status?: ServiceStatus;
};

export type CreateServiceRequest = {
  name: string;
  description?: string;
};

export type UpdateServiceRequest = {
  name?: string;
  description?: string;
};

export type UpdateServiceStatusRequest = {
  status: ServiceStatus;
};

export type RentalPricing = {
  id?: string;
  pricePerBox?: number;
  currency?: string;
  effectiveFrom?: string;
  effectiveTo?: string | null;
  status?: PricingStatus;
};

export type CreateRentalPricingRequest = {
  pricePerBox: number;
  currency: string;
  effectiveFrom: string;
  effectiveTo?: string | null;
};

export type MovingPricing = {
  id?: string;
  originRegion?: string;
  destinationRegion?: string;
  price?: number;
  currency?: string;
  effectiveFrom?: string;
  effectiveTo?: string | null;
};

export type CreateMovingPricingRequest = {
  originRegion: string;
  destinationRegion: string;
  price: number;
  currency: string;
  effectiveFrom: string;
  effectiveTo?: string | null;
};

export type PackingPricing = {
  id?: string;
  pricePerBox?: number;
  currency?: string;
  effectiveFrom?: string;
  effectiveTo?: string | null;
};

export type CreatePackingPricingRequest = {
  pricePerBox: number;
  currency: string;
  effectiveFrom: string;
  effectiveTo?: string | null;
};

export type StoragePricing = {
  id?: string;
  dailyPricePerBox?: number;
  currency?: string;
  effectiveFrom?: string;
  effectiveTo?: string | null;
};

export type CreateStoragePricingRequest = {
  dailyPricePerBox: number;
  currency: string;
  effectiveFrom: string;
  effectiveTo?: string | null;
};

export type DepositSettings = {
  id?: string;
  replacementValuePerBox?: number;
  currency?: string;
  effectiveFrom?: string;
  effectiveTo?: string | null;
};

export type CreateDepositSettingsRequest = {
  replacementValuePerBox: number;
  currency: string;
  effectiveFrom: string;
  effectiveTo?: string | null;
};

export type UserStatus = ServiceStatus;

export type User = {
  id?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  role?: Role;
  status?: UserStatus;
  createdAt?: string;
};

export type UserListQuery = PaginationQuery & {
  roleId?: string;
  status?: UserStatus;
};

export type CreateUserRequest = {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  roleId: string;
};

export type UpdateUserRequest = {
  fullName?: string;
  email?: string;
  phone?: string;
  roleId?: string;
};

export type UpdateUserStatusRequest = {
  status: UserStatus;
};

export type Role = {
  id?: string;
  name?: string;
  displayName?: string;
};

export type Permission = {
  id?: string;
  key?: string;
  description?: string;
};

export type Box = {
  id?: string;
  boxNumber?: string;
  qrCode?: string;
  status?: BoxStatus;
  batchId?: string | null;
  createdAt?: string;
};

export type BoxListQuery = PaginationQuery & {
  status?: BoxStatus;
  search?: string;
};

export type CreateBoxBatchRequest = {
  quantity: number;
  batchReference?: string | null;
};

export type CreateBoxBatchResponse = {
  batchId?: string;
  createdCount?: number;
  boxes?: Box[];
};

export type BoxStatusHistory = {
  id?: string;
  boxId?: string;
  oldStatus?: BoxStatus;
  newStatus?: BoxStatus;
  changedBy?: string;
  bookingId?: string | null;
  reason?: string;
  createdAt?: string;
};

export type RetirementRequest = {
  id?: string;
  box?: Box;
  submittedBy?: string;
  reason?: string;
  evidenceUrls?: string[];
  status?: RetirementRequestStatus;
  decisionBy?: string | null;
  decisionReason?: string | null;
  submittedAt?: string;
  decidedAt?: string | null;
};

export type RetirementRequestListQuery = PaginationQuery & {
  status?: RetirementRequestStatus;
};

export type DecideRetirementRequest = {
  decision: RetirementDecision;
  decisionReason?: string;
};
