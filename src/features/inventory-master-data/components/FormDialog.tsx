import type { FormEvent, ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import { Button } from "@/shared/components/Button";
import { FormAlert } from "./FormAlert";
import { ScrollFade } from "./ScrollFade";

type Props = {
  title: string;
  description: string;
  submitLabel: string;
  destructive?: boolean;
  loading: boolean;
  formError: string | null;
  onSubmit: (event: FormEvent) => void;
  onClose: () => void;
  children: ReactNode;
};

export function FormDialog(props: Props) {
  const { loading, onClose } = props;
  return (
    <Dialog open onOpenChange={(open) => !open && !loading && onClose()}>
      <DialogContent dir="rtl" className="max-h-[92svh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{props.title}</DialogTitle>
          <DialogDescription>{props.description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={props.onSubmit} noValidate className="space-y-4">
          {props.children}
          <FormAlert message={props.formError} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              إلغاء
            </Button>
            <Button type="submit" variant={props.destructive ? "destructive" : "default"} disabled={loading}>
              {loading ? "جارٍ الحفظ..." : props.submitLabel}
            </Button>
          </DialogFooter>
          <ScrollFade />
        </form>
      </DialogContent>
    </Dialog>
  );
}
