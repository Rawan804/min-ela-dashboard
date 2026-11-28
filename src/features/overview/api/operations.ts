import { boxStatuses } from "@/shared/types";
import type {
  DemoBox as Box,
  DemoRetirementRequest as RetirementRequest,
  RetirementDecision,
} from "@/shared/types";

export { boxStatuses };

export const demoEmployeeIds = [
  "EMP-001",
  "EMP-002",
  "EMP-003",
  "EMP-004",
  "EMP-005",
  "EMP-006",
  "EMP-007",
  "EMP-008",
  "EMP-009",
  "EMP-010",
  "EMP-011",
  "EMP-012",
] as const;

let boxes: Box[] = [
  { id: "box-125", boxNumber: "BOX-000125", status: "AVAILABLE", createdAt: "2026-11-18T08:30:00Z" },
  { id: "box-126", boxNumber: "BOX-000126", status: "AVAILABLE", createdAt: "2026-11-18T08:32:00Z" },
  { id: "box-127", boxNumber: "BOX-000127", status: "AVAILABLE", createdAt: "2026-11-18T08:35:00Z" },
  { id: "box-128", boxNumber: "BOX-000128", status: "AVAILABLE", createdAt: "2026-11-18T08:37:00Z" },
  { id: "box-129", boxNumber: "BOX-000129", status: "AVAILABLE", createdAt: "2026-11-18T08:40:00Z" },
  { id: "box-130", boxNumber: "BOX-000130", status: "AVAILABLE", createdAt: "2026-11-18T08:45:00Z" },
  { id: "box-131", boxNumber: "BOX-000131", status: "AVAILABLE", createdAt: "2026-11-18T08:50:00Z" },
  { id: "box-132", boxNumber: "BOX-000132", status: "AVAILABLE", createdAt: "2026-11-18T08:55:00Z" },
  { id: "box-133", boxNumber: "BOX-000133", status: "ASSIGNED", createdAt: "2026-11-19T09:10:00Z" },
  { id: "box-134", boxNumber: "BOX-000134", status: "ASSIGNED", createdAt: "2026-11-19T09:12:00Z" },
  { id: "box-135", boxNumber: "BOX-000135", status: "ASSIGNED", createdAt: "2026-11-19T09:15:00Z" },
  { id: "box-136", boxNumber: "BOX-000136", status: "ASSIGNED", createdAt: "2026-11-19T09:20:00Z" },
  { id: "box-137", boxNumber: "BOX-000137", status: "DELIVERED", createdAt: "2026-11-20T10:00:00Z" },
  { id: "box-138", boxNumber: "BOX-000138", status: "DELIVERED", createdAt: "2026-11-20T10:05:00Z" },
  { id: "box-139", boxNumber: "BOX-000139", status: "DELIVERED", createdAt: "2026-11-20T10:12:00Z" },
  { id: "box-140", boxNumber: "BOX-000140", status: "PENDING_INSPECTION", createdAt: "2026-11-21T11:00:00Z" },
  { id: "box-141", boxNumber: "BOX-000141", status: "PENDING_INSPECTION", createdAt: "2026-11-21T11:15:00Z" },
  { id: "box-142", boxNumber: "BOX-000142", status: "MISSING", createdAt: "2026-11-22T12:00:00Z" },
  { id: "box-143", boxNumber: "BOX-000143", status: "DAMAGED", createdAt: "2026-11-22T12:30:00Z" },
  { id: "box-144", boxNumber: "BOX-000144", status: "UNDER_MAINTENANCE", createdAt: "2026-11-23T08:20:00Z" },
  { id: "box-145", boxNumber: "BOX-000145", status: "UNDER_MAINTENANCE", createdAt: "2026-11-23T08:40:00Z" },
  { id: "box-146", boxNumber: "BOX-000146", status: "RETIRED", createdAt: "2026-11-24T09:00:00Z" },
  { id: "box-147", boxNumber: "BOX-000147", status: "RETIRED", createdAt: "2026-11-24T09:10:00Z" },
  { id: "box-148", boxNumber: "BOX-000148", status: "RETIRED", createdAt: "2026-11-24T09:20:00Z" },
];

let retirementRequests: RetirementRequest[] = [
  {
    id: "retirement-001",
    box: boxes[18],
    reason: "تلف واضح في هيكل الصندوق بعد الاستخدام.",
    status: "PENDING",
    submittedAt: "2026-11-28T08:15:00Z",
  },
  {
    id: "retirement-002",
    box: boxes[19],
    reason: "تعذّر إصلاح الغطاء وإغلاق الصندوق بإحكام.",
    status: "PENDING",
    submittedAt: "2026-11-28T07:40:00Z",
  },
  {
    id: "retirement-003",
    box: boxes[17],
    reason: "ضرر في الزاوية السفلية يؤثر على سلامة النقل.",
    status: "PENDING",
    submittedAt: "2026-11-27T14:25:00Z",
  },
  {
    id: "retirement-004",
    box: boxes[16],
    reason: "تشقّق في الجدار الجانبي للصندوق.",
    status: "PENDING",
    submittedAt: "2026-11-27T10:05:00Z",
  },
];

const wait = () => new Promise((resolve) => setTimeout(resolve, 220));
const copyBox = (box: Box): Box => ({ ...box });
const copyRequest = (request: RetirementRequest): RetirementRequest => ({
  ...request,
  box: copyBox(request.box),
  evidenceUrls: request.evidenceUrls ? [...request.evidenceUrls] : undefined,
});

export const operationsApi = {
  async getBoxes(): Promise<Box[]> {
    await wait();
    return boxes.map(copyBox);
  },

  async getPendingRetirementRequests(): Promise<RetirementRequest[]> {
    await wait();
    return retirementRequests
      .filter((request) => request.status === "PENDING")
      .map(copyRequest);
  },

  async getRetirementRequest(id: string): Promise<RetirementRequest> {
    await wait();
    const request = retirementRequests.find((item) => item.id === id);
    if (!request) throw new Error("تعذّر العثور على طلب إخراج الصندوق.");
    return copyRequest(request);
  },

  async decideRetirementRequest(
    id: string,
    decision: RetirementDecision,
    decisionReason?: string,
  ): Promise<void> {
    await wait();
    const request = retirementRequests.find((item) => item.id === id);
    if (!request || request.status !== "PENDING") {
      throw new Error("لم يعد الطلب متاحاً لاتخاذ قرار.");
    }

    const status = decision === "APPROVE" ? "APPROVED" : "REJECTED";
    retirementRequests = retirementRequests.map((item) =>
      item.id === id ? { ...item, status, decisionReason: decisionReason ?? null } : item,
    );

    if (decision === "APPROVE") {
      boxes = boxes.map((box) =>
        box.id === request.box.id ? { ...box, status: "RETIRED" } : box,
      );
    }
  },
};
