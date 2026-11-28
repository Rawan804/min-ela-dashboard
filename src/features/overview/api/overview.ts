import type { OperationsOverviewDemoData } from "@/shared/types";
import { operationsApi } from "./operations";

export const overviewApi = {
  async get(): Promise<OperationsOverviewDemoData> {
    const [boxes, pendingRetirementRequests] = await Promise.all([
      operationsApi.getBoxes(),
      operationsApi.getPendingRetirementRequests(),
    ]);

    return { boxes, pendingRetirementRequests };
  },
};
