import type { CSSProperties } from "react";
import { Outlet } from "react-router-dom";
import { AppSidebar } from "@/shared/components/AppSidebar";
import MovingScrollRoad from "@/shared/components/MovingScrollRoad";
import { PageScrollFade } from "@/shared/components/PageScrollFade";
import { SiteHeader } from "@/shared/components/SiteHeader";
import { SidebarInset, SidebarProvider } from "@/shared/components/Sidebar";

export function AppShell() {
  return (
    <SidebarProvider
      defaultOpen={false}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 68)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as CSSProperties
      }
    >
      <AppSidebar variant="sidebar" />
      <MovingScrollRoad/>
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col">
            <div className="flex flex-col gap-(--page-gap) pt-(--page-top) pb-(--page-bottom)">
              <Outlet />
            </div>
          </div>
        </div>
        <PageScrollFade />
      </SidebarInset>
    </SidebarProvider>
  );
}
