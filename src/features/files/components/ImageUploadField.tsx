import { useId, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { CatalogImage } from "./CatalogImage";
import { toApiError } from "@/shared/api";
import { filesRepository } from "@/shared/config/filesDataSource";
import { Button } from "@/shared/components/Button";
import { Label } from "@/shared/components/Label";

type Props = {
  /** Id currently selected in the form (original id, or the one from a fresh upload). */
  fileId: string | null | undefined;
  onChange: (fileId: string) => void;
  alt: string;
  disabled?: boolean;
};

/**
 * Upload goes through the documented file flow; the entity itself only receives `imageFileId` when the
 * parent form is saved. Existing images can be replaced but not cleared (the spec has no way to clear).
 */
export function ImageUploadField({ fileId, onChange, alt, disabled }: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const pick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploading) return;
    setUploading(true);
    setError("");
    try {
      const view = await filesRepository.uploadImage(file);
      onChange(view.id);
    } catch (e) {
      setError(toApiError(e).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId}>الصورة <span className="text-xs font-normal text-muted-foreground">(اختياري)</span></Label>
      <div className="flex items-center gap-3">
        <CatalogImage fileId={fileId} alt={alt} className="h-16 w-24 rounded-lg" />
        {filesRepository.canUpload ? (
          <>
            <input ref={inputRef} id={inputId} type="file" accept="image/*" className="sr-only" onChange={pick} disabled={disabled || uploading} />
            <Button type="button" variant="outline" disabled={disabled || uploading} onClick={() => inputRef.current?.click()}>
              <ImagePlus />{uploading ? "جارٍ الرفع..." : fileId ? "استبدال الصورة" : "رفع صورة"}
            </Button>
          </>
        ) : (
          <p id={inputId} className="text-xs text-muted-foreground">رفع الصور غير مفعّل: رمز غرض الملف (purpose) غير مضبوط في الإعدادات.</p>
        )}
      </div>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
