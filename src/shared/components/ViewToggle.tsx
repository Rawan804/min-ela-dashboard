import { LayoutGrid, Table2 } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ToggleGroup";

export type ListView = "cards" | "table";

const STORAGE_KEY = "min-ela:list-view";

export function readStoredView(): ListView {
  try {
    return localStorage.getItem(STORAGE_KEY) === "table" ? "table" : "cards";
  } catch {
    return "cards";
  }
}

export function storeView(view: ListView) {
  try {
    localStorage.setItem(STORAGE_KEY, view);
  } catch {
    // التخزين غير متاح — الاختيار يبقى بالذاكرة فقط.
  }
}

/** تبديل عرض (بطاقات / جدول). */
export function ViewToggle({ value, onChange }: { value: ListView; onChange: (view: ListView) => void }) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      spacing={0}
      value={value}
      aria-label="طريقة العرض"
      onValueChange={(next) => {
        if (next === "cards" || next === "table") onChange(next);
      }}
    >
      <ToggleGroupItem value="cards" aria-label="عرض بطاقات" className="h-10 w-11 sm:h-9 sm:w-10">
        <LayoutGrid />
      </ToggleGroupItem>
      <ToggleGroupItem value="table" aria-label="عرض جدول" className="h-10 w-11 sm:h-9 sm:w-10">
        <Table2 />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
