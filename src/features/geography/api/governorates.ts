import { getList, patchOne } from "./http";
import type {
  Governorate,
  GovernorateListQuery,
  Paginated,
  UpdateGovernorateRequest,
} from "../types";

export const geographyQueryKeys = {
  governorates: ["geography", "governorates"] as const,
  zones: ["geography", "zones"] as const,
  areas: ["geography", "areas"] as const,
};

export const governoratesApi = {
  /** ADM-008. Includes inactive governorates. */
  list: (params: GovernorateListQuery = {}): Promise<Paginated<Governorate>> =>
    getList<Governorate>("/admin/governorates", params),

  /** ADM-010. Used to activate / deactivate (no deletion exists). */
  update: (governorateId: number, input: UpdateGovernorateRequest): Promise<Governorate> =>
    patchOne<Governorate>(`/admin/governorates/${governorateId}`, input),
};
