import { Badge } from "@/shared/components/Badge";
import { PageHeader } from "@/shared/components/PageHeader";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/Tabs";
import { INVENTORY_TABS } from "../constants";
import { useUpdateParams } from "../hooks/useUpdateParams";
import { ReasonsTab } from "./ReasonsTab";
import { WarehousesTab } from "./WarehousesTab";

export default function InventoryMasterDataPage() {
  const { searchParams, updateParams } = useUpdateParams();
  const tab = searchParams.get("tab") === "reasons" ? "reasons" : "warehouses";

  const changeTab = (value: string) =>
    updateParams({
      tab: value === "warehouses" ? null : value,
      status: null,
      area: null,
      type: null,
      page: null,
    });

  return (
    <div dir="rtl"
      className="feature-page">
      <PageHeader
        flush
        title="البيانات الأساسية للمخزون"
        description="المستودعات وأسباب التلف والفقدان."
        actions={
          <Badge variant="outline" className="border-brand-coral/30 bg-brand-coral/10 text-brand-coral">
            بيانات تجريبية
          </Badge>
        }
      />
      <div className="min-w-0">
        <Tabs value={tab} onValueChange={changeTab}>
          <TabsList>
            {INVENTORY_TABS.map((item) => (
              <TabsTrigger key={item.value} value={item.value}>{item.label}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      {tab === "warehouses" ? <WarehousesTab /> : <ReasonsTab />}
    </div>
  );
}
