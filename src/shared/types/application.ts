import type {
  Box as ApiBox,
  CreateServiceRequest,
  RetirementRequest as ApiRetirementRequest,
  RetirementRequestStatus,
  Service as ApiService,
  ServiceStatus,
} from "./adminApi";

export type AuthRole = "admin" | "operations" | "inventory" | "field_leader";
export type AuthUser = {
  id: string;
  name: string;
  role: AuthRole;
  permissions: string[];
};
export type LoginInput = { email: string; password: string };

export type DemoService = Omit<ApiService, "id" | "name" | "status"> & {
  id: string;
  name: string;
  status: ServiceStatus;
};
export type DemoServiceInput = CreateServiceRequest;

export type DemoBox = Omit<ApiBox, "id" | "boxNumber" | "status" | "createdAt"> & {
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
