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

type Props = {
  user: User;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function UserStatusDialog({ user, pending, onConfirm, onClose }: Props) {
  const deactivating = user.status === "ACTIVE";
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{deactivating ? "تعطيل الحساب؟" : "تفعيل الحساب؟"}</DialogTitle>
          <DialogDescription>
            {deactivating
              ? `لن يتمكن «${user.fullName}» من تسجيل الدخول حتى يُعاد تفعيل حسابه.`
              : `سيتمكن «${user.fullName}» من تسجيل الدخول من جديد.`}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={pending}>إلغاء</Button>
          <Button
            variant={deactivating ? "destructive" : "default"}
            onClick={onConfirm}
            disabled={pending}
          >
            {pending ? "جارٍ التحديث..." : "تأكيد"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
