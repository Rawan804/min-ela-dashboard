import { Separator } from "@/shared/components/Separator";
import { SidebarTrigger } from "@/shared/components/Sidebar";
import { ThemeToggle } from "@/shared/components/ThemeToggle";

const today = new Intl.DateTimeFormat("ar-u-nu-latn", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());

export function SiteHeader() {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ms-1 md:hidden" />
        <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4 md:hidden" />
        <span className="text-sm text-muted-foreground">لوحة الإدارة</span>
        <div className="ms-auto flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground sm:block">{today}</span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
