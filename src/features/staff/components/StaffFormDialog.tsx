import { useRef, useState } from "react";
import { Info } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { Label } from "@/shared/components/Label";
import { IDENTITY_REF_MAX_LENGTH, roleRequiresWarehouse } from "../constants";
import { StaffFieldError, type StaffField } from "../errors";
import type { Role, Warehouse } from "../types";
import { RoleChoice } from "./RoleChoice";
import { ScrollFade } from "./ScrollFade";
import { WarehouseSelect } from "./WarehouseSelect";

export type StaffFormValues = {
  identityRef: string;
  roleId: string;
  warehouseId: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Staff roles only. */
  roles: Role[];
  rolesLoading: boolean;
  /** Active warehouses only. */
  warehouses: Warehouse[];
  warehousesLoading: boolean;
  /** Demo only: identity references that can be tried. Pass nothing with the real backend. */
  identityHints?: string[];
  /**
   * `idempotencyKey` stays the same while the same data is re-sent (e.g. after a
   * network failure) and changes as soon as the user edits any field.
   */
  onSubmit: (values: StaffFormValues, idempotencyKey: string) => Promise<void>;
};

type FieldErrors = Partial<Record<StaffField, string>>;

export function StaffFormDialog({
  open,
  onOpenChange,
  roles,
  rolesLoading,
  warehouses,
  warehousesLoading,
  identityHints = [],
  onSubmit,
}: Props) {
  const [values, setValues] = useState<StaffFormValues>({
    identityRef: "",
    roleId: "",
    warehouseId: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const idempotencyKey = useRef(crypto.randomUUID());

  const selectedRole = roles.find((role) => String(role.id) === values.roleId);
  const showWarehouse = Boolean(selectedRole);
  const warehouseRequired = selectedRole ? roleRequiresWarehouse(selectedRole.code) : false;

  const set = (field: keyof StaffFormValues) => (value: string) => {
    idempotencyKey.current = crypto.randomUUID();
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const identityRef = values.identityRef.trim();
    if (!identityRef) next.identityRef = "معرّف الهوية مطلوب.";
    else if (identityRef.length > IDENTITY_REF_MAX_LENGTH) next.identityRef = "معرّف الهوية طويل جداً.";
    if (!values.roleId) next.roleId = "اختر دور الموظف.";
    if (warehouseRequired && !values.warehouseId) next.warehouseId = "هذا الدور يتطلب تحديد مستودع.";
    return next;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate();
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }
    setLoading(true);
    setFormError("");
    try {
      await onSubmit(
        { ...values, identityRef: values.identityRef.trim() },
        idempotencyKey.current,
      );
    } catch (submitError) {
      if (submitError instanceof StaffFieldError) {
        setErrors(submitError.fields);
      } else {
        setFormError(submitError instanceof Error ? submitError.message : "تعذّر إنشاء الموظف.");
      }
      setLoading(false);
      return;
    }
    setLoading(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (loading ? undefined : onOpenChange(next))}>
      <DialogContent dir="rtl" className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>إضافة موظف جديد</DialogTitle>
          <DialogDescription>
            يُنشأ الموظف من هوية موثّقة في Auth0. لا كلمة مرور محلية ولا يُدخل الاسم يدوياً.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <ScrollFade maxHeightClassName="max-h-[56svh]">
            <div className="space-y-5">
              <p className="flex items-start gap-2 rounded-lg bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
                <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                الاسم والبريد والهاتف تُقرأ من الهوية الموثّقة، ويولّد الخادم الرقم الوظيفي تلقائياً.
                لا يمكن تحويل حساب عميل إلى موظف.
              </p>

              <div className="space-y-2">
                <Label htmlFor="staff-identity">معرّف الهوية</Label>
                <Input
                  id="staff-identity"
                  dir="ltr"
                  className="text-end"
                  placeholder="auth0|..."
                  value={values.identityRef}
                  maxLength={IDENTITY_REF_MAX_LENGTH}
                  disabled={loading}
                  onChange={(event) => set("identityRef")(event.target.value)}
                  aria-invalid={Boolean(errors.identityRef)}
                  autoComplete="off"
                  spellCheck={false}
                />
                {errors.identityRef && (
                  <p className="text-xs text-destructive">{errors.identityRef}</p>
                )}
                {identityHints.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs text-muted-foreground">
                      بيانات تجريبية، اضغط لتعبئة المعرّف:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {identityHints.map((hint) => (
                        <button
                          key={hint}
                          type="button"
                          dir="ltr"
                          disabled={loading}
                          onClick={() => set("identityRef")(hint)}
                          className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
                        >
                          {hint}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>الدور</Label>
                <RoleChoice
                  name="staff-role"
                  roles={roles}
                  value={values.roleId}
                  onChange={(value) => {
                    set("roleId")(value);
                    setErrors((previous) => ({ ...previous, warehouseId: undefined }));
                  }}
                  loading={rolesLoading}
                  disabled={loading}
                  invalid={Boolean(errors.roleId)}
                />
                {errors.roleId && <p className="text-xs text-destructive">{errors.roleId}</p>}
              </div>

              {showWarehouse && (
                <div className="space-y-2">
                  <Label htmlFor="staff-warehouse">
                    المستودع{warehouseRequired ? "" : " (اختياري)"}
                  </Label>
                  <WarehouseSelect
                    id="staff-warehouse"
                    value={values.warehouseId}
                    onChange={set("warehouseId")}
                    warehouses={warehouses}
                    loading={warehousesLoading || loading}
                    placeholder="اختر المستودع"
                    invalid={Boolean(errors.warehouseId)}
                  />
                  {errors.warehouseId ? (
                    <p className="text-xs text-destructive">{errors.warehouseId}</p>
                  ) : (
                    warehouseRequired && (
                      <p className="text-xs text-muted-foreground">هذا الدور يتطلب تحديد مستودع.</p>
                    )
                  )}
                </div>
              )}

              {formError && <p className="text-sm text-destructive">{formError}</p>}
            </div>
          </ScrollFade>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              إلغاء
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "جارٍ الإنشاء..." : "إضافة الموظف"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
