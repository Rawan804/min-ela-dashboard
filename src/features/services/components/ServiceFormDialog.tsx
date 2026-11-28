import { useState } from "react";
import { ImagePlus, RotateCcw } from "lucide-react";
import type { DemoService as Service, DemoServiceInput as ServiceInput } from "@/shared/types";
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

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
  onSubmit: (data: ServiceInput, image?: string | null) => Promise<void>;
};

export function ServiceFormDialog({ open, onOpenChange, service, onSubmit }: Props) {
  const [name, setName] = useState(service?.name ?? "");
  const [description, setDescription] = useState(service?.description ?? "");
  const [image, setImage] = useState<string | null>(null);
  const [resetImage, setResetImage] = useState(false);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageError("يرجى اختيار ملف صورة صالح.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError("حجم الصورة يجب ألا يتجاوز 5 ميغابايت.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setImageError("تعذّرت قراءة الصورة. حاول اختيار ملف آخر.");
        return;
      }
      setImage(reader.result);
      setResetImage(false);
      setImageError("");
    };
    reader.onerror = () => setImageError("تعذّرت قراءة الصورة. حاول اختيار ملف آخر.");
    reader.readAsDataURL(file);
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
      await onSubmit({
        name: normalizedName,
        description: description.trim(),
      }, resetImage ? null : image ?? undefined);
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
      <DialogContent dir="rtl" className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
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

          <div className="space-y-2">
            <Label htmlFor="service-image">صورة الخدمة</Label>
            <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-3">
              <img
                src={
                  image ??
                  (resetImage || !service ? getCatalogServiceImage(service?.id ?? "") : getServiceImage(service.id))
                }
                alt="معاينة صورة الخدمة"
                className="size-20 shrink-0 rounded-lg border border-border/70 object-cover"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <Input
                  id="service-image"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageChange}
                  aria-describedby="service-image-note"
                  className="h-auto min-w-0 py-2 file:me-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary-foreground"
                />
                <p id="service-image-note" className="text-xs text-muted-foreground">
                  JPG أو PNG أو WebP، بحد أقصى 5 ميغابايت. تظهر في جلسة العرض فقط ولا تُرسل إلى الـ API.
                </p>
                {imageError && <p className="text-xs text-destructive">{imageError}</p>}
                {service && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setImage(null);
                      setResetImage(true);
                      setImageError("");
                    }}
                  >
                    <RotateCcw />
                    استعادة الصورة الافتراضية
                  </Button>
                )}
              </div>
              <ImagePlus className="hidden size-5 shrink-0 text-muted-foreground sm:block" />
            </div>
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
