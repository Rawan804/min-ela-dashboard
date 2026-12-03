import type {
  Box as ApiBox,
  RetirementRequest as ApiRetirementRequest,
  RetirementRequestStatus,
  Service as ApiService,
} from "./adminApi";

export type AuthRole = "admin" | "operations" | "inventory" | "field_leader";
export type AuthUser = {
  id: string;
  name: string;
  role: AuthRole;
  permissions: string[];
};
export type LoginInput = { email: string; password: string };

export type DemoService = ApiService & { id: string; code: string; name: string };

export type DemoBox = Omit<ApiBox, "id" | "boxNumber" | "status" | "createdAt" | "qrCode" | "batchId"> & {
  id: string;
  boxNumber: string;
  status: NonNullable<ApiBox["status"]>;
  createdAt: string;
};

export type DemoRetirementRequest = Omit<
  ApiRetirementRequest,
  "id" | "box" | "reason" | "status" | "submittedAt"
> & {
  id: string;
  box: DemoBox;
  reason: string;
  status: RetirementRequestStatus;
  submittedAt: string;
};

export type OperationsOverviewDemoData = {
  boxes: DemoBox[];
  pendingRetirementRequests: DemoRetirementRequest[];
};
