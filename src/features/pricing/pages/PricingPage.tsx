import { Badge } from "@/shared/components/Badge";
import { PageHeader } from "@/shared/components/PageHeader";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/Tabs";
import { useUpdateParams } from "../hooks/useUpdateParams";
import { RatesTab } from "./RatesTab";
import { TaxRatesTab } from "./TaxRatesTab";

export default function PricingPage() {
  const { searchParams, updateParams } = useUpdateParams();
  const tab = searchParams.get("tab") === "taxes" ? "taxes" : "rates";

  const changeTab = (value: string) =>
    updateParams({
      tab: value === "rates" ? null : value,
      type: null, service: null, package: null, zone: null, currency: null, view: null, page: null,
    });

  return (
    <div dir="rtl"
      className="feature-page">
      <PageHeader
        flush
        title="التسعير"
        description="التعرفات ومعدلات الضرائب."
        actions={
          <Badge variant="outline" className="border-brand-coral/30 bg-brand-coral/10 text-brand-coral">
            بيانات تجريبية
          </Badge>
        }
      />
      <div className="min-w-0">
        <Tabs value={tab} onValueChange={changeTab}>
          <TabsList>
            <TabsTrigger value="rates">التعرفات</TabsTrigger>
            <TabsTrigger value="taxes">الضرائب</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      {tab === "rates" ? <RatesTab /> : <TaxRatesTab />}
    </div>
  );
}
