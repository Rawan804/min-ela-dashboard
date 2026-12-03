import { Search } from "lucide-react";
import { Input } from "@/shared/components/Input";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/Tabs";

export type ServiceStatusFilter = "all" | "active" | "inactive";

type Props = {
  status: ServiceStatusFilter;
  onStatusChange: (value: ServiceStatusFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
};

/** Both controls filter the already-loaded list: the endpoint accepts no query parameters. */
export function ServiceFilters({ status, onStatusChange, search, onSearchChange }: Props) {
  return (
    <section aria-label="البحث والتصفية" className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <Tabs value={status} onValueChange={(value) => onStatusChange(value as ServiceStatusFilter)} className="w-full lg:w-auto">
        <TabsList className="h-10 w-full lg:w-auto">
          <TabsTrigger value="all" className="h-8 flex-1 lg:flex-none lg:px-4">الكل</TabsTrigger>
          <TabsTrigger value="active" className="h-8 flex-1 lg:flex-none lg:px-4">نشطة</TabsTrigger>
          <TabsTrigger value="inactive" className="h-8 flex-1 lg:flex-none lg:px-4">غير نشطة</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="relative w-full lg:w-80">
        <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="البحث عن خدمة"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="ابحث باسم الخدمة"
          className="h-10 ps-9 sm:h-9"
        />
      </div>
    </section>
  );
}
