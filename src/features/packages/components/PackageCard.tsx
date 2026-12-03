import { Link } from "react-router-dom";
import { Eye, Pencil, Power, PowerOff } from "lucide-react";
import type { PackageDto } from "../api/packages.types";
import { categoryLabel, inclusionSummary } from "./packageDisplay";
import { InclusionChips } from "./InclusionChips";
import { CatalogImage } from "@/features/files";
import { Button } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { StatusBadge } from "@/shared/components/StatusBadge";

type Props = { item: PackageDto; onEdit: (item: PackageDto) => void; onToggle: (item: PackageDto) => void };

/** Package card: cover image, name, short description and what's included. Every card has the same structure/height. */
export function PackageCard({ item, onEdit, onToggle }: Props) {
  const href = `/packages/${encodeURIComponent(String(item.id))}`;
  return (
    <Card className="group/pkg relative h-full gap-0 overflow-hidden border-0 py-0 shadow-none ring-1 ring-border transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
      <div className="relative">
        <CatalogImage fileId={item.imageFileId} alt="" className="aspect-[2/1] w-full rounded-none" />
        <StatusBadge
          label={item.isActive ? "نشطة" : "غير نشطة"}
          tone={item.isActive ? "success" : "muted"}
          className="absolute start-3 top-3 bg-card text-foreground shadow-sm ring-1 ring-black/5"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-0.5">
          <h3 className="text-base leading-6 font-semibold">
            <Link to={href} title={item.nameAr} className="line-clamp-1 rounded-sm outline-none after:absolute after:inset-0 after:content-['']">
              {item.nameAr}
            </Link>
          </h3>
          <p className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="font-mono tracking-wide" dir="ltr">{item.code}</span>
            <span aria-hidden="true">·</span>
            <span>{categoryLabel(item.propertyCategory)}</span>
          </p>
        </div>

        <p className="line-clamp-2 h-10 text-sm leading-5 text-muted-foreground">{item.description?.trim() ? item.description : "بدون وصف"}</p>

        <InclusionChips items={inclusionSummary(item)} max={4} className="mt-auto min-h-[3.25rem]" />
      </div>

      <div className="relative z-10 flex h-12 items-center justify-between gap-2 border-t border-border/70 px-3">
        <Button variant="ghost" size="sm" asChild>
          <Link to={href}><Eye />التفاصيل</Link>
        </Button>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="size-9 sm:size-8" aria-label={`تعديل ${item.nameAr}`} onClick={() => onEdit(item)}><Pencil /></Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-9 sm:size-8"
            aria-label={`${item.isActive ? "تعطيل" : "تفعيل"} ${item.nameAr}`}
            onClick={() => onToggle(item)}
          >
            {item.isActive ? <PowerOff className="text-destructive" /> : <Power />}
          </Button>
        </div>
      </div>
    </Card>
  );
}
