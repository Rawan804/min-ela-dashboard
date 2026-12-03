import { useState } from "react";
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
import { Label } from "@/shared/components/Label";
import type { UserRole } from "../constants";
import { RoleSelect } from "./RoleSelect";

type Props = {
  user: User;
  roles: UserRole[];
  rolesLoading: boolean;
  pending: boolean;
  onConfirm: (roleId: string) => void;
  onClose: () => void;
};

export function ChangeRoleDialog({ user, roles, rolesLoading, pending, onConfirm, onClose }: Props) {
  const [roleId, setRoleId] = useState(user.role.id);
  const nextRole = roles.find((role) => role.id === roleId);
  const changed = roleId !== user.role.id && Boolean(nextRole);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>تغيير دور المستخدم</DialogTitle>
          <DialogDescription>
            اختر دوراً جديداً لـ «{user.fullName}». يمكن اختيار الأدوار الموجودة في النظام فقط.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="change-role">الدور</Label>
          <RoleSelect
            id="change-role"
            value={roleId}
            onChange={setRoleId}
            roles={roles}
            loading={rolesLoading}
            placeholder="اختر الدور"
          />
          {changed && (
            <p className="rounded-lg bg-amber-500/10 p-3 text-sm leading-relaxed text-amber-700 dark:text-amber-400">
              سيتغيّر دوره من «{user.role.displayName ?? user.role.name}» إلى «
              {nextRole?.displayName ?? nextRole?.name}»، وستتغيّر صلاحياته فوراً.
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={pending}>إلغاء</Button>
          <Button onClick={() => onConfirm(roleId)} disabled={!changed || pending}>
            {pending ? "جارٍ التحديث..." : "تأكيد التغيير"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
