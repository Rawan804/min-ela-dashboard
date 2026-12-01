import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { useFile } from "../hooks/useFile";
import { Skeleton } from "@/shared/components/Skeleton";
import { cn } from "cn";

type Props = {
  fileId?: string | null;
  alt: string;
  /** Size/aspect/rounding come from the caller so thumbnails and covers share one component. */
  className?: string;
};

/**
 * Shows the image behind an `imageFileId` using the URL the API returns (FileView.viewUrl).
 * Loading → skeleton; no id / not READY / failed load → neutral placeholder. Always object-cover.
 */
export function CatalogImage({ fileId, alt, className }: Props) {
  const file = useFile(fileId);
  const [broken, setBroken] = useState(false);
  const url = file.data?.status === "READY" ? file.data.viewUrl : null;
  useEffect(() => setBroken(false), [url]);

  const box = cn("shrink-0 overflow-hidden bg-muted", className);

  if (fileId && file.isLoading) return <Skeleton className={cn("shrink-0 rounded-lg", className)} />;
  if (!fileId || !url || broken) {
    return (
      <div role="img" aria-label={fileId ? `تعذّر عرض صورة ${alt}` : `لا توجد صورة لـ ${alt}`} className={cn(box, "grid place-items-center text-muted-foreground")}>
        <ImageOff aria-hidden="true" className="size-1/3 min-h-4 min-w-4" />
      </div>
    );
  }
  return (
    <div className={box}>
      <img src={url} alt={alt} loading="lazy" decoding="async" onError={() => setBroken(true)} className="size-full object-cover" />
    </div>
  );
}
