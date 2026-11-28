import { useState } from "react";
import { ImagePlus, RotateCcw ,Upload , Trash2 } from "lucide-react";

import type {
  DemoService as Service,
  DemoServiceInput as ServiceInput,
  ServiceStatus,
} from "@/shared/types";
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
import { Textarea } from "@/shared/components/Textarea";
import { getCatalogServiceImage, getServiceImage } from "../api/serviceImageSources";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/Select";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
  onSubmit: (
    data: ServiceInput,
    image?: string | null,
    status?: ServiceStatus,
  ) => Promise<void>;
};

export function ServiceFormDialog({ open, onOpenChange, service, onSubmit }: Props) {
  const [name, setName] = useState(service?.name ?? "");
  const [description, setDescription] = useState(service?.description ?? "");
  const [status, setStatus] = useState<ServiceStatus>(service?.status ?? "ACTIVE");
  const [image, setImage] = useState<string | null>(null);
  const [resetImage, setResetImage] = useState(false);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState("");
  const [loading, setLoading] = useState(false);
const [fileName, setFileName] = useState("");
const [isDragging, setIsDragging] = useState(false);
  const handleImageFile = (file?: File) => {
  if (!file) return;

  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    setImageError("يرجى اختيار صورة بصيغة JPG أو PNG أو WebP.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setImageError("حجم الصورة يجب ألا يتجاوز 5 ميغابايت.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    if (typeof reader.result !== "string") {
      setImageError("تعذّرت قراءة الصورة.");
      return;
    }

    setImage(reader.result);
    setFileName(file.name);
    setResetImage(false);
    setImageError("");
  };

  reader.onerror = () => {
    setImageError("تعذّرت قراءة الصورة.");
  };

  reader.readAsDataURL(file);
};

const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  handleImageFile(event.target.files?.[0]);
  event.target.value = "";
};

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = name.trim();
    if (!normalizedName) {
      setError("اسم الخدمة مطلوب.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await onSubmit(
        {
          name: normalizedName,
          description: description.trim(),
        },
        resetImage ? null : image ?? undefined,
        service ? status : undefined,
      );
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "تعذّر حفظ الخدمة.");
      setLoading(false);
      return;
    }
    setLoading(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
     <DialogContent
  dir="rtl"
  showCloseButton={false}
  className="service-form-scroll max-h-[92svh] overflow-y-auto sm:max-w-lg"
>
        <DialogHeader>
          <DialogTitle>{service ? "تعديل الخدمة" : "إضافة خدمة جديدة"}</DialogTitle>
          <DialogDescription>
            أضف اسم الخدمة ووصفاً مختصراً لها في الكتالوج.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="service-name">اسم الخدمة</Label>
            <Input
              id="service-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="service-description">الوصف (اختياري)</Label>
            <Textarea
              id="service-description"
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          {service && (
            <div className="space-y-2">
              <Label htmlFor="service-status">حالة الخدمة</Label>
              <Select
                value={status}
                onValueChange={(value) => setStatus(value === "INACTIVE" ? "INACTIVE" : "ACTIVE")}
                disabled={loading}
              >
                <SelectTrigger id="service-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">نشطة</SelectItem>
                  <SelectItem value="INACTIVE">غير نشطة</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          
<div className="space-y-3">
  <Label htmlFor="service-image">صورة الخدمة</Label>

  <div
    onDragOver={(event) => {
      event.preventDefault();
      setIsDragging(true);
    }}
    onDragLeave={() => setIsDragging(false)}
    onDrop={(event) => {
      event.preventDefault();
      setIsDragging(false);
      handleImageFile(event.dataTransfer.files?.[0]);
    }}
    className={`relative overflow-hidden rounded-xl border-2 border-dashed p-5 transition-all ${
      isDragging
        ? "border-primary bg-primary/5"
        : "border-border hover:border-primary/50 bg-muted/20"
    }`}
  >
    <input
      id="service-image"
      type="file"
      accept="image/png,image/jpeg,image/webp"
      onChange={handleImageChange}
      className="sr-only"
    />

    <div className="flex flex-col items-center gap-4 sm:flex-row">
      {/* Image Preview */}
      <div className="relative shrink-0">
        <img
          src={
            image ??
            (resetImage || !service
              ? getCatalogServiceImage(service?.id ?? "")
              : getServiceImage(service.id))
          }
          alt="معاينة صورة الخدمة"
          className="size-24 rounded-xl border border-border object-cover shadow-sm"
        />

        {image && (
          <button
            type="button"
            onClick={() => {
              setImage(null);
              setFileName("");
              setImageError("");
              setResetImage(false);
            }}
            className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-destructive text-white shadow-md transition hover:scale-105"
            aria-label="إزالة الصورة المختارة"
          >
            <Trash2 className="size-3.5" />
          </button>
        )}
      </div>

      {/* Upload Area */}
      <div className="min-w-0 flex-1 space-y-2 text-center sm:text-right">
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <Upload className="size-4 text-primary" />
          <p className="text-sm font-semibold">
            {image ? "تم اختيار الصورة" : "أضيف صورة الخدمة"}
          </p>
        </div>

        <p className="text-xs text-muted-foreground">
          اسحب الصورة الى هنا ، أو اختار من جهازك
        </p>

        <label
          htmlFor="service-image"
          className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          <ImagePlus className="me-2 size-4" />
          اختيار صورة
        </label>

        {image && fileName && (
          <p className="truncate text-xs text-muted-foreground" dir="ltr">
            {fileName}
          </p>
        )}
      </div>
    </div>

    
  </div>

  {imageError && (
    <p className="text-xs text-destructive">{imageError}</p>
  )}

  {service && (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => {
        setImage(null);
        setFileName("");
        setResetImage(true);
        setImageError("");
      }}
    >
      <RotateCcw className="me-2 size-4" />
      استعادة الصورة الافتراضية
    </Button>
  )}
</div>


          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              إلغاء
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "جارٍ الحفظ..." : "حفظ الخدمة"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
