import { isAxiosError } from "axios";

export type StaffField = "identityRef" | "roleId" | "warehouseId" | "reason";

/** Errors that belong to form fields (identity not found, warehouse required, ...). */
export class StaffFieldError extends Error {
  fields: Partial<Record<StaffField, string>>;

  constructor(fields: Partial<Record<StaffField, string>>, message?: string) {
    super(message ?? Object.values(fields)[0] ?? "بعض الحقول غير صالحة.");
    this.name = "StaffFieldError";
    this.fields = fields;
  }
}

export class StaffNotFoundError extends Error {
  constructor(message = "الموظف غير موجود.") {
    super(message);
    this.name = "StaffNotFoundError";
  }
}

/**
 * Arabic text per error `code` (the frontend switches on `code`, not on `message`).
 * The first block comes from the spec (section 9.2); the second block are codes the
 * spec does not define yet and that the backend team has to confirm.
 */
export const staffErrorMessages: Record<string, string> = {
  AUTH_REQUIRED: "يجب تسجيل الدخول.",
  TOKEN_INVALID: "انتهت الجلسة، سجّل الدخول من جديد.",
  FORBIDDEN: "ليس لديك صلاحية لهذا الإجراء.",
  ACCOUNT_INACTIVE: "هذا الحساب غير فعّال.",
  MFA_REQUIRED: "يتطلب هذا الإجراء التحقق بخطوتين (MFA).",
  VALIDATION_ERROR: "بعض الحقول غير صالحة.",
  RESOURCE_NOT_FOUND: "العنصر المطلوب غير موجود.",
  INVALID_STATE_TRANSITION: "هذا الانتقال غير مسموح من الحالة الحالية.",
  IDEMPOTENCY_CONFLICT: "أُرسل هذا الطلب سابقاً ببيانات مختلفة. أعد المحاولة.",
  RATE_LIMITED: "طلبات كثيرة خلال وقت قصير، حاول بعد قليل.",

  // Proposed (not in the spec yet).
  IDENTITY_NOT_FOUND: "لم يُعثر على هوية موثّقة بهذا المعرّف.",
  IDENTITY_ALREADY_PROVISIONED: "هذه الهوية مرتبطة بحساب موظف بالفعل.",
  CUSTOMER_CANNOT_BE_STAFF: "لا يمكن تحويل حساب عميل إلى موظف.",
  LAST_ADMIN_PROTECTED: "لا يمكن تنفيذ ذلك لأنه آخر مدير نشط في النظام.",
  WAREHOUSE_REQUIRED: "هذا الدور يتطلب تحديد مستودع.",
  WAREHOUSE_NOT_AVAILABLE: "المستودع غير موجود أو غير فعّال.",
  SAME_ROLE: "الموظف يملك هذا الدور بالفعل.",
  SAME_WAREHOUSE: "الموظف مرتبط بهذا المستودع بالفعل.",
};

const fieldByCode: Record<string, StaffField> = {
  IDENTITY_NOT_FOUND: "identityRef",
  IDENTITY_ALREADY_PROVISIONED: "identityRef",
  CUSTOMER_CANNOT_BE_STAFF: "identityRef",
  WAREHOUSE_REQUIRED: "warehouseId",
  WAREHOUSE_NOT_AVAILABLE: "warehouseId",
  SAME_WAREHOUSE: "warehouseId",
  SAME_ROLE: "roleId",
};

const knownFields: StaffField[] = ["identityRef", "roleId", "warehouseId", "reason"];

type ApiErrorBody = {
  error?: { code?: string; message?: string; details?: unknown };
  requestId?: string;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** The spec does not fix the shape of `details`: accept an array or `{ fields: [...] }`. */
function readFieldIssues(details: unknown): { field?: string; issue?: string }[] {
  const list = Array.isArray(details)
    ? details
    : isRecord(details) && Array.isArray(details.fields)
      ? details.fields
      : [];
  return list.filter(isRecord).map((item) => ({
    field: typeof item.field === "string" ? item.field : undefined,
    issue:
      typeof item.issue === "string"
        ? item.issue
        : typeof item.message === "string"
          ? item.message
          : undefined,
  }));
}

/**
 * Turns the backend error body into the errors this feature understands.
 * Anything unknown (network, 5xx, unknown code) is returned untouched so the
 * shared `toApiError` can show it.
 */
export function translateStaffError(error: unknown): unknown {
  if (!isAxiosError<ApiErrorBody>(error)) return error;
  const body = error.response?.data?.error;
  const code = body?.code;
  if (!code) return error;

  if (code === "VALIDATION_ERROR") {
    const fields: Partial<Record<StaffField, string>> = {};
    for (const detail of readFieldIssues(body.details)) {
      const field = knownFields.find((item) => item === detail.field);
      if (field) fields[field] = detail.issue || staffErrorMessages.VALIDATION_ERROR;
    }
    return Object.keys(fields).length
      ? new StaffFieldError(fields)
      : new Error(staffErrorMessages.VALIDATION_ERROR);
  }

  const field = fieldByCode[code];
  if (field) return new StaffFieldError({ [field]: staffErrorMessages[code] });
  if (code === "RESOURCE_NOT_FOUND") return new StaffNotFoundError();
  if (staffErrorMessages[code]) return new Error(staffErrorMessages[code]);
  return error;
}
