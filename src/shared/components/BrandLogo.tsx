import logo from "@/shared/assets/logo.png";
import { cn } from "@/shared/lib/utils";

/** اللوغو الرسمي (النسخة الكحلية). حجم افتراضي 36px. */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <img
      src={logo}
      alt="من إلى"
      draggable={false}
      className={cn("size-9 shrink-0 select-none rounded-[22%]", className)}
    />
  );
}
