import type {
  Box,
  BoxListQuery,
  BoxStatusHistory,
  CreateBoxBatchRequest,
  CreateBoxBatchResponse,
} from "@/shared/types";
import { MAX_BATCH_QUANTITY, type BoxStatus } from "../constants";

/**
 * Mock data layer. It exposes the SAME method names / signatures as `boxesApi`
 * (list, createBatch, get, getHistory) so switching to the real backend is a
 * one-line change in hooks/useBoxes.ts.
 */

const DEMO_USER = "demo-user-001";

const statusCycle: BoxStatus[] = [
  "AVAILABLE",
  "AVAILABLE",
  "ASSIGNED",
  "DELIVERED",
  "AVAILABLE",
  "PENDING_INSPECTION",
  "ASSIGNED",
  "AVAILABLE",
  "DAMAGED",
  "DELIVERED",
  "MISSING",
  "AVAILABLE",
  "UNDER_MAINTENANCE",
  "RETIRED",
];

// Status path each box went through to reach its current status.
const statusPaths: Record<BoxStatus, BoxStatus[]> = {
  AVAILABLE: ["AVAILABLE"],
  ASSIGNED: ["AVAILABLE", "ASSIGNED"],
  DELIVERED: ["AVAILABLE", "ASSIGNED", "DELIVERED"],
  PENDING_INSPECTION: ["AVAILABLE", "ASSIGNED", "DELIVERED", "PENDING_INSPECTION"],
  MISSING: ["AVAILABLE", "ASSIGNED", "DELIVERED", "MISSING"],
  DAMAGED: ["AVAILABLE", "ASSIGNED", "DELIVERED", "PENDING_INSPECTION", "DAMAGED"],
  UNDER_MAINTENANCE: [
    "AVAILABLE",
    "ASSIGNED",
    "DELIVERED",
    "PENDING_INSPECTION",
    "DAMAGED",
    "UNDER_MAINTENANCE",
  ],
  RETIRED: ["AVAILABLE", "ASSIGNED", "DELIVERED", "PENDING_INSPECTION", "DAMAGED", "RETIRED"],
};

const transitionReasons: Partial<Record<BoxStatus, string>> = {
  ASSIGNED: "تم تخصيص الصندوق لحجز عميل.",
  DELIVERED: "تم تسليم الصندوق إلى العميل.",
  PENDING_INSPECTION: "أُعيد الصندوق وبانتظار الفحص.",
  MISSING: "لم يُعَد الصندوق في الموعد المحدد.",
  DAMAGED: "تبيّن وجود تلف أثناء الفحص.",
  UNDER_MAINTENANCE: "أُرسل الصندوق للصيانة.",
  RETIRED: "تم إخراج الصندوق من الخدمة نهائياً.",
};

const batches = [
  { id: "demo-batch-001", from: 1, to: 20, createdAt: "2026-09-10T09:00:00Z" },
  { id: "demo-batch-002", from: 21, to: 40, createdAt: "2026-10-15T09:00:00Z" },
  { id: "demo-batch-003", from: 41, to: 48, createdAt: "2026-11-20T09:00:00Z" },
];

const pad = (n: number) => String(n).padStart(6, "0");
const boxId = (n: number) => `demo-box-${pad(n)}`;
const boxNumber = (n: number) => `BOX-${pad(n)}`;
const qrFor = (n: number) => `MINTO-BOX:${boxNumber(n)}`;

function seed() {
  const boxList: Box[] = [];
  const historyMap: Record<string, BoxStatusHistory[]> = {};

  for (let n = 1; n <= 48; n++) {
    const batch = batches.find((item) => n >= item.from && n <= item.to)!;
    const status = statusCycle[(n - 1) % statusCycle.length];
    const created = new Date(batch.createdAt).getTime();
    const id = boxId(n);

    boxList.push({
      id,
      boxNumber: boxNumber(n),
      qrCode: qrFor(n),
      status,
      batchId: batch.id,
      createdAt: new Date(created + n * 60_000).toISOString(),
    });

    const path = statusPaths[status];
    historyMap[id] = path.slice(1).map((next, index) => ({
      id: `demo-history-${pad(n)}-${index + 1}`,
      boxId: id,
      oldStatus: path[index],
      newStatus: next,
      changedBy: DEMO_USER,
      bookingId: next === "ASSIGNED" || next === "DELIVERED" ? `demo-booking-${pad(n)}` : null,
      reason: transitionReasons[next] ?? "",
      createdAt: new Date(created + (index + 1) * 5 * 86_400_000).toISOString(),
    }));
  }
  return { boxList, historyMap };
}

const seeded = seed();
let boxes: Box[] = seeded.boxList;
const histories: Record<string, BoxStatusHistory[]> = seeded.historyMap;
let nextNumber = 49;

const wait = () => new Promise((resolve) => setTimeout(resolve, 180));
const copy = (box: Box): Box => ({ ...box });
const byNewest = (a: Box, b: Box) =>
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() ||
  b.boxNumber.localeCompare(a.boxNumber);

export const demoBoxesApi = {
  async list(params: BoxListQuery = {}): Promise<Box[]> {
    await wait();
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.max(1, params.limit ?? 20);
    const term = params.search?.trim().toLowerCase();

    return boxes
      .filter((box) => !params.status || box.status === params.status)
      .filter((box) => !term || box.boxNumber.toLowerCase().includes(term))
      .sort(byNewest)
      .slice((page - 1) * limit, page * limit)
      .map(copy);
  },

  async createBatch(input: CreateBoxBatchRequest): Promise<CreateBoxBatchResponse> {
    await wait();
    const { quantity } = input;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_BATCH_QUANTITY) {
      throw new Error(`عدد الصناديق يجب أن يكون بين 1 و${MAX_BATCH_QUANTITY}.`);
    }

    const batchId = `demo-batch-${crypto.randomUUID()}`;
    const now = Date.now();
    const created: Box[] = Array.from({ length: quantity }, (_, index) => {
      const n = nextNumber + index;
      return {
        id: boxId(n),
        boxNumber: boxNumber(n),
        qrCode: qrFor(n),
        status: "AVAILABLE" as BoxStatus,
        batchId,
        createdAt: new Date(now + index).toISOString(),
      };
    });
    nextNumber += quantity;
    boxes = [...boxes, ...created];
    created.forEach((box) => {
      histories[box.id] = [];
    });

    return { batchId, createdCount: created.length, boxes: created.map(copy) };
  },

  async get(id: string): Promise<Box> {
    await wait();
    const box = boxes.find((item) => item.id === id);
    if (!box) throw new Error("تعذّر العثور على الصندوق.");
    return copy(box);
  },

  async getHistory(id: string): Promise<BoxStatusHistory[]> {
    await wait();
    if (!boxes.some((item) => item.id === id)) throw new Error("تعذّر العثور على الصندوق.");
    return (histories[id] ?? []).map((item) => ({ ...item }));
  },
};
