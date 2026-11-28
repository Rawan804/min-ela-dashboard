import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { operationsApi } from "../api/operations";
import { overviewApi } from "../api/overview";
import { toApiError } from "@/shared/api";

const KEY = ["operations-overview"];

export const useOverview = () =>
  useQuery({ queryKey: KEY, queryFn: overviewApi.get, staleTime: 60_000 });

export const useRetirementRequest = (id: string | null) =>
  useQuery({
    queryKey: [...KEY, "retirement-request", id],
    queryFn: () => {
      if (!id) throw new Error("A retirement request ID is required.");
      return operationsApi.getRetirementRequest(id);
    },
    enabled: Boolean(id),
  });

export const useDecideRetirementRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      decision,
      decisionReason,
    }: {
      id: string;
      decision: "APPROVE" | "REJECT";
      decisionReason?: string;
    }) => operationsApi.decideRetirementRequest(id, decision, decisionReason),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: KEY });
      toast.success("تم تسجيل القرار على الطلب.");
    },
    onError: (error: unknown) => toast.error(toApiError(error).message),
  });
};
