import { Check, X } from "lucide-react";
import { Badge } from "@/shared/components/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/Card";
import { getPackageFeatures } from "../packageFeatures";
import type { MovingPackage } from "../types";

const categoryLabels = {
  packing: "التعبئة والحماية",
  disassembly: "فك الأثاث",
  transportation: "النقل",
  assembly: "تركيب الأثاث",
  unpacking: "ما بعد النقل",
} as const;

const categoryOrder = ["packing", "disassembly", "transportation", "assembly", "unpacking"] as const;

export function PackagePreview({ package: item }: { package: MovingPackage }) {
  const features = getPackageFeatures(item);
  const includedCount = features.filter((feature) => feature.included).length;

  return (
    <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
      <div className="h-1.5 bg-primary" />
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-xs tracking-wide text-muted-foreground" dir="ltr">{item.code}</p>
            <CardTitle className="mt-1 text-xl">{item.name}</CardTitle>
          </div>
          <Badge variant={item.status === "ACTIVE" ? "default" : "secondary"}>
            {item.status === "ACTIVE" ? "متاحة للعملاء" : "غير متاحة"}
          </Badge>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">{item.description}</p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">
            {item.minHomeArea} م²{item.maxHomeArea === null ? " فأكثر" : ` – ${item.maxHomeArea} م²`}
          </Badge>
          <Badge variant="outline">{item.boxQuantity} صندوق نقل</Badge>
          <Badge variant="outline">{includedCount} خدمة مشمولة</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {categoryOrder.map((category) => {
          const categoryFeatures = features.filter((feature) => feature.category === category);
          if (!categoryFeatures.length) return null;
          return (
            <section key={category} className="space-y-2">
              <h3 className="text-xs font-semibold text-muted-foreground">{categoryLabels[category]}</h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {categoryFeatures.map((feature) => (
                  <li
                    key={feature.label}
                    className={`flex items-center gap-2 text-sm ${
                      feature.included ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    <span
                      className={`grid size-5 shrink-0 place-items-center rounded-full ${
                        feature.included
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {feature.included ? <Check className="size-3" /> : <X className="size-3" />}
                    </span>
                    <span>{feature.label}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </CardContent>
    </Card>
  );
}
