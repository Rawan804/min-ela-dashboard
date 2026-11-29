import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { User } from "@/shared/types";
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
import { MIN_PASSWORD_LENGTH, type UserRole } from "../constants";
import { UserFieldError } from "../errors";
import { RoleSelect } from "./RoleSelect";

export type UserFormValues = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  roleId: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** `null` = create an employee, otherwise edit this user. */
  user: User | null;
  roles: UserRole[];
  rolesLoading: boolean;
  onSubmit: (values: UserFormValues) => Promise<void>;
};

type FieldErrors = Partial<Record<keyof UserFormValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function UserFormDialog({ open, onOpenChange, user, roles, rolesLoading, onSubmit }: Props) {
  const isEdit = Boolean(user);
  const [values, setValues] = useState<UserFormValues>({
    fullName: user?.fullName ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    password: "",
    roleId: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (field: keyof UserFormValues) => (value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!values.fullName.trim()) next.fullName = "الاسم الكامل مطلوب.";
    if (!values.email.trim()) next.email = "البريد الإلكتروني مطلوب.";
    else if (!EMAIL_PATTERN.test(values.email.trim())) next.email = "صيغة البريد الإلكتروني غير صحيحة.";
    if (!isEdit) {
      if (values.password.length < MIN_PASSWORD_LENGTH) {
        next.password = `كلمة المرور يجب ألا تقل عن ${MIN_PASSWORD_LENGTH} أحرف.`;
      }
      if (!values.roleId) next.roleId = "اختر دور الموظف.";
    }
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
      await onSubmit({
        ...values,
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
      });
    } catch (submitError) {
      if (submitError instanceof UserFieldError) {
        setErrors({ [submitError.field]: submitError.message });
      } else {
        setFormError(submitError instanceof Error ? submitError.message : "تعذّر حفظ المستخدم.");
      }
      setLoading(false);
      return;
    }
    setLoading(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "تعديل بيانات المستخدم" : "إضافة موظف جديد"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "عدّل بيانات الحساب. لتغيير الدور استخدم خيار «تغيير الدور»."
              : "أنشئ حساب موظف وعيّن له أحد الأدوار الموجودة في النظام."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="user-name">الاسم الكامل</Label>
            <Input
              id="user-name"
              value={values.fullName}
              onChange={(event) => set("fullName")(event.target.value)}
              aria-invalid={Boolean(errors.fullName)}
              autoComplete="off"
            />
            {errors.fullName && <p className="text-xs text-destructive">{errors.fullName}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-email">البريد الإلكتروني</Label>
            <Input
              id="user-email"
              type="email"
              dir="ltr"
              className="text-end"
              value={values.email}
              onChange={(event) => set("email")(event.target.value)}
              aria-invalid={Boolean(errors.email)}
              autoComplete="off"
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-phone">رقم الهاتف (اختياري)</Label>
            <Input
              id="user-phone"
              type="tel"
              dir="ltr"
              className="text-end"
              value={values.phone}
              onChange={(event) => set("phone")(event.target.value)}
              autoComplete="off"
            />
          </div>

          {!isEdit && (
            <>
              <div className="space-y-2">
                <Label htmlFor="user-password">كلمة المرور</Label>
                <div className="relative">
                  <Input
                    id="user-password"
                    type={showPassword ? "text" : "password"}
                    dir="ltr"
                    className="pe-10 text-end"
                    value={values.password}
                    onChange={(event) => set("password")(event.target.value)}
                    aria-invalid={Boolean(errors.password)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                    className="absolute end-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {errors.password ? (
                  <p className="text-xs text-destructive">{errors.password}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {MIN_PASSWORD_LENGTH} أحرف على الأقل.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="user-role">الدور</Label>
                <RoleSelect
                  id="user-role"
                  value={values.roleId}
                  onChange={set("roleId")}
                  roles={roles}
                  loading={rolesLoading}
                  placeholder="اختر الدور"
                  invalid={Boolean(errors.roleId)}
                />
                {errors.roleId && <p className="text-xs text-destructive">{errors.roleId}</p>}
              </div>
            </>
          )}

          {formError && <p className="text-sm text-destructive">{formError}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              إلغاء
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "جارٍ الحفظ..." : isEdit ? "حفظ التعديلات" : "إضافة الموظف"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
