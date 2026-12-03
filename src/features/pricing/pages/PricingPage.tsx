import { Badge } from "@/shared/components/Badge";
import { PageHeader } from "@/shared/components/PageHeader";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/Tabs";
import { ScrollFade } from "../components/ScrollFade";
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
      className="flex min-w-0 flex-col gap-5 px-4 pb-16 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500 sm:px-6 lg:gap-6 lg:px-8">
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
      <ScrollFade />
    </div>
  );
}
