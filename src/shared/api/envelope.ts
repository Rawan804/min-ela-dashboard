/** Success envelopes per API spec §9.2. */
export type ApiMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ApiEnvelope<T> = { data: T; requestId?: string };

export type ApiListEnvelope<T> = { data: T[]; meta?: ApiMeta; requestId?: string };

/** INTEGER ids are numbers, BIGINT ids are strings, UUIDs are strings (spec §9.1). */
export type EntityId = number | string;
