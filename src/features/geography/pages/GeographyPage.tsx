import { useUpdateParams } from "../hooks/useUpdateParams";
import { GEOGRAPHY_TABS, isGeographyTab, type GeographyTab } from "../constants";
import { GovernoratesTab } from "./GovernoratesTab";
import { ZonesTab } from "./ZonesTab";
import { AreasTab } from "./AreasTab";
import { PageHeader } from "@/shared/components/PageHeader";
import { Badge } from "@/shared/components/Badge";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/Tabs";

export default function GeographyPage() {
  const { searchParams, updateParams } = useUpdateParams();
  const tabParam = searchParams.get("tab");
  const tab: GeographyTab = isGeographyTab(tabParam) ? tabParam : "governorates";

  // Each tab has its own filters, so switching tab clears them all.
  const changeTab = (value: string) =>
    updateParams({
      tab: value === "governorates" ? null : value,
      governorate: null,
      zone: null,
      status: null,
      serviceable: null,
      q: null,
      page: null,
    });

  return (
    <div
      dir="rtl"
      className="flex min-w-0 flex-col gap-5 px-4 pb-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:px-6 lg:gap-6 lg:px-8"
    >
      <PageHeader
        flush
        title="البيانات الجغرافية"
        description="المحافظات ومناطق التوصيل والأحياء وتغطيتها."
        actions={
          <Badge variant="outline" className="border-brand-coral/30 bg-brand-coral/10 text-brand-coral">
            بيانات تجريبية
          </Badge>
        }
      />

      <div className="min-w-0 overflow-x-auto">
        <Tabs value={tab} onValueChange={changeTab}>
          <TabsList>
            {GEOGRAPHY_TABS.map((item) => (
              <TabsTrigger key={item.value} value={item.value}>
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {tab === "governorates" && <GovernoratesTab />}
      {tab === "zones" && <ZonesTab />}
      {tab === "areas" && <AreasTab />}
    </div>
  );
}
