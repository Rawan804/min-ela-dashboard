import { Search } from "lucide-react";
import { Input } from "@/shared/components/Input";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/Tabs";

export type PackageStatusFilter = "all" | "active" | "inactive";

type Props = {
  status: PackageStatusFilter;
  onStatusChange: (value: PackageStatusFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
};

/** Status maps to the documented `isActive` param; search filters the loaded list client-side. */
export function PackageFilters({ status, onStatusChange, search, onSearchChange }: Props) {
  return (
    <section aria-label="البحث والتصفية" className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Tabs value={status} onValueChange={(v) => onStatusChange(v as PackageStatusFilter)} className="w-full sm:w-auto">
          <TabsList className="h-10 w-full sm:w-auto">
            <TabsTrigger value="all" className="h-8 flex-1 sm:flex-none sm:px-4">الكل</TabsTrigger>
            <TabsTrigger value="active" className="h-8 flex-1 sm:flex-none sm:px-4">نشطة</TabsTrigger>
            <TabsTrigger value="inactive" className="h-8 flex-1 sm:flex-none sm:px-4">غير نشطة</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="relative w-full lg:w-80">
        <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="البحث عن باقة"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ابحث بالاسم أو الرمز"
          className="h-10 ps-9 sm:h-9"
        />
      </div>
    </section>
  );
}
