import { axiosClient } from "@/shared/api";
import { translateInventoryError } from "../errors";
import type { Paginated } from "../types";

/**
 * Success envelopes of the spec (section 9.2):
 *   single: { data: {...}, requestId }
 *   list:   { data: [...], meta: { page, limit, total, totalPages }, requestId }
 * The `/v1` prefix is expected in the axios baseURL, so paths here start with `/admin`.
 */
type One<T> = { data: T; requestId?: string };
type Many<T> = { data: T[]; meta: Paginated<T>["meta"]; requestId?: string };

async function guard<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw translateInventoryError(error);
  }
}

export const getList = <T>(url: string, params?: object) =>
  guard(async (): Promise<Paginated<T>> => {
    const response = await axiosClient.get<Many<T>>(url, { params });
    return { data: response.data.data, meta: response.data.meta };
  });

export const getOne = <T>(url: string, params?: object) =>
  guard(async () => {
    const response = await axiosClient.get<One<T>>(url, { params });
    return response.data.data;
  });

export const postOne = <T>(url: string, body: object, idempotencyKey: string) =>
  guard(async () => {
    const response = await axiosClient.post<One<T>>(url, body, {
      headers: { "Idempotency-Key": idempotencyKey },
    });
    return response.data.data;
  });

export const patchOne = <T>(url: string, body: object) =>
  guard(async () => {
    const response = await axiosClient.patch<One<T>>(url, body);
    return response.data.data;
  });
