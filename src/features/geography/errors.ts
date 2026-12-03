import { isAxiosError } from "axios";

export type GeographyField =
  | "name"
  | "governorateId"
  | "deliveryZoneId"
  | "googlePlaceId"
  | "isServiceable"
  | "isActive";

const knownFields: GeographyField[] = [
  "name",
  "governorateId",
  "deliveryZoneId",
  "googlePlaceId",
  "isServiceable",
  "isActive",
];

/** Field aliases the server may use (`zoneId` is the list filter name). */
const fieldAliases: Record<string, GeographyField> = { zoneId: "deliveryZoneId" };

/** A validation error that belongs to form fields (400 VALIDATION_ERROR). */
export class GeographyFieldError extends Error {
  fields: Partial<Record<GeographyField, string>>;

  constructor(fields: Partial<Record<GeographyField, string>>, message?: string) {
    super(message ?? Object.values(fields)[0] ?? "بعض الحقول غير صالحة.");
    this.name = "GeographyFieldError";
    this.fields = fields;
  }
}

/**
 * A business-rule rejection (409 / 422), e.g. a name that is already used.
 * The spec has no geography-specific codes yet, so the dialogs show the server's
 * Arabic `message` inside the form.
 */
export class GeographyRuleError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status = 409, code?: string) {
    super(message);
    this.name = "GeographyRuleError";
    this.status = status;
    this.code = code;
  }
}

export class GeographyNotFoundError extends Error {
  constructor(message = "العنصر غير موجود، حدّث الصفحة وحاول مجدداً.") {
    super(message);
    this.name = "GeographyNotFoundError";
  }
}

/** Fallback text per code, used only when the server sends no `message`. */
const messagesByCode: Record<string, string> = {
  VALIDATION_ERROR: "بعض الحقول غير صالحة.",
  AUTH_REQUIRED: "يجب تسجيل الدخول.",
  TOKEN_INVALID: "انتهت الجلسة، سجّل الدخول من جديد.",
  FORBIDDEN: "ليس لديك صلاحية لهذا الإجراء.",
  ACCOUNT_INACTIVE: "هذا الحساب غير فعّال.",
  MFA_REQUIRED: "يلزم التحقق بخطوتين لهذا الإجراء.",
  RESOURCE_NOT_FOUND: "العنصر غير موجود، حدّث الصفحة وحاول مجدداً.",
  IDEMPOTENCY_CONFLICT: "تم إرسال هذا الطلب مسبقاً ببيانات مختلفة.",
  RATE_LIMITED: "محاولات كثيرة، انتظر قليلاً ثم أعد المحاولة.",
  INTERNAL_ERROR: "حدث خطأ غير متوقع.",
  SERVICE_UNAVAILABLE: "الخدمة غير متاحة حالياً.",
};

/** Error envelope of the spec (section 9.2): { error: { code, message, details }, requestId }. */
type ErrorEnvelope = {
  error?: { code?: string; message?: string; details?: unknown };
  requestId?: string;
};

const asField = (name: string): GeographyField | undefined => {
  const mapped = fieldAliases[name] ?? name;
  return knownFields.find((field) => field === mapped);
};

/**
 * `details` has no fixed shape in the spec. Accepts the common ones:
 *  [{ field, message | issue | reason }]  ·  { fields: { name: "..." } }  ·  { name: "..." }
 */
function parseFieldErrors(details: unknown): Partial<Record<GeographyField, string>> {
  const result: Partial<Record<GeographyField, string>> = {};
  const add = (name: unknown, text: unknown) => {
    const field = typeof name === "string" ? asField(name) : undefined;
    if (field && typeof text === "string" && text) result[field] = text;
  };

  const source =
    details && typeof details === "object" && "fields" in details
      ? (details as { fields: unknown }).fields
      : details;

  if (Array.isArray(source)) {
    for (const item of source) {
      if (item && typeof item === "object") {
        const row = item as Record<string, unknown>;
        add(row.field, row.message ?? row.issue ?? row.reason);
      }
    }
  } else if (source && typeof source === "object") {
    for (const [name, text] of Object.entries(source)) add(name, text);
  }
  return result;
}

/**
 * Turns the backend error into the errors this feature understands.
 * Network errors and unknown cases are returned untouched for the shared `toApiError`.
 */
export function translateGeographyError(error: unknown): unknown {
  if (!isAxiosError<ErrorEnvelope>(error) || !error.response) return error;

  const { status, data } = error.response;
  const code = data?.error?.code;
  const message = data?.error?.message || (code ? messagesByCode[code] : undefined);

  if (status === 400) {
    const fields = parseFieldErrors(data?.error?.details);
    return Object.keys(fields).length
      ? new GeographyFieldError(fields, message)
      : new Error(message ?? messagesByCode.VALIDATION_ERROR);
  }
  if (status === 404) return new GeographyNotFoundError(message);
  if (status === 409 || status === 422) {
    return new GeographyRuleError(message ?? "تعذّر تنفيذ العملية.", status, code);
  }
  if (message) return new Error(message);
  return error;
}
