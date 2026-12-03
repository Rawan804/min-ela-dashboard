import { getList, patchOne, postOne } from "./http";
import type {
  CreateDamageReasonRequest,
  DamageReason,
  DamageReasonListQuery,
  Paginated,
  UpdateDamageReasonRequest,
} from "../types";

/**
 * ASSUMED endpoints: damage / loss reasons are not in the API spec.
 * Confirm the paths and fields with the backend; any change belongs in this file.
 */
const BASE = "/admin/damage-reasons";

export const damageReasonsApi = {
  list: (params: DamageReasonListQuery = {}): Promise<Paginated<DamageReason>> =>
    getList<DamageReason>(BASE, params),

  create: (input: CreateDamageReasonRequest, idempotencyKey: string): Promise<DamageReason> =>
    postOne<DamageReason>(BASE, input, idempotencyKey),

  update: (id: string, input: UpdateDamageReasonRequest): Promise<DamageReason> =>
    patchOne<DamageReason>(`${BASE}/${encodeURIComponent(id)}`, input),
};
