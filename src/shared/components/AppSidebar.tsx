import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Boxes,
  Users,
  ShieldCheck,
  ScrollText,
  LogOut,
  MapPin,
  type LucideIcon,
  CircleDollarSignIcon,
  PackageOpen,
} from "lucide-react";
import { useAuth } from "@/features/auth";
import { BrandLogo } from "@/shared/components/BrandLogo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/shared/components/Sidebar";

type NavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  perm?: string;
  soon?: boolean;
};

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "التشغيل",
    items: [{ title: "الرئيسية", url: "/", icon: LayoutDashboard }],
  },
  {
    label: "إعدادات المنصة",
    items: [
      { title: "الخدمات ", url: "/services", icon: Package, perm: "pricing.manage" },
            { title: "الأسعار ", url: "/pricing", icon:CircleDollarSignIcon, perm: "pricing.manage" },
      { title: "الصناديق", url: "/boxes", icon: PackageOpen, perm: "pricing.manage" },
      { title: "الباقات", url: "/packages", icon: Boxes, perm: "pricing.manage" },
      { title: "الموظفون", url: "/staff", icon: Users, perm: "pricing.manage" },
      { title: "الأدوار", url: "/roles", icon: ShieldCheck, perm: "pricing.manage" },
      { title: "المستخدمون", url: "/users", icon: Users, perm: "pricing.manage" },
      { title: "سجل التدقيق", url: "/audit", icon: ScrollText, soon: true },
      { title: "الجغرافيا", url: "/geography", icon: MapPin, perm: "pricing.manage" },
      { title: "المخزن", url: "/inventory", icon: Boxes, perm: "pricing.manage" },
      { title: "التسعير", url: "/pricing", icon: CircleDollarSignIcon, perm: "pricing.manage" },
    ],
  },
];

const roleLabels: Record<string, string> = {
  admin: "مدير النظام",
  operations: "موظف العمليات",
  inventory: "موظف المخزن",
  field_leader: "مسؤول الفريق الميداني",
};

const activeCls =
  "relative data-[active=true]:bg-sidebar-accent data-[active=true]:font-semibold data-[active=true]:text-sidebar-accent-foreground " +
  "data-[active=true]:before:absolute data-[active=true]:before:inset-y-2 data-[active=true]:before:start-0 " +
  "data-[active=true]:before:w-[3px] data-[active=true]:before:rounded-full data-[active=true]:before:bg-brand-coral";

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { user, logout, can } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const initial = (user?.name ?? "م").trim().charAt(0);

  return (
    <Sidebar side="right" collapsible="icon" {...props}>
      <SidebarHeader className="px-4 py-5">
        <div className="flex items-center gap-3">
          <BrandLogo className="size-10 group-data-[collapsible=icon]:size-8" />
          <div className="leading-tight group-data-[collapsible=icon]:hidden">
            <p className="font-heading text-base font-bold text-sidebar-foreground">من إلى</p>
            <p className="text-xs text-sidebar-foreground/60">لوحة الإدارة والتشغيل</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {groups.map((group) => {
          const items = group.items.filter((i) => !i.perm || can(i.perm));
          if (!items.length) return null;
          return (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel className="text-sidebar-foreground/50">
                {group.label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.url === "/" ? pathname === "/" : pathname.startsWith(item.url);

                    if (item.soon) {
                      return (
                        <SidebarMenuItem key={item.url}>
                          <SidebarMenuButton
                            aria-disabled
                            tooltip={`${item.title} — قريباً`}
                            className="cursor-not-allowed text-sidebar-foreground/45 hover:bg-transparent hover:text-sidebar-foreground/45"
                          >
                            <Icon />
                            <span>{item.title}</span>
                            <span className="ms-auto rounded-full bg-sidebar-accent px-2 py-0.5 text-[10px] group-data-[collapsible=icon]:hidden">
                              قريباً
                            </span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    }

                    return (
                      <SidebarMenuItem key={item.url}>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          tooltip={item.title}
                          className={activeCls}
                        >
                          <NavLink to={item.url} end={item.url === "/"}>
                            <Icon />
                            <span>{item.title}</span>
                          </NavLink>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 px-1 group-data-[collapsible=icon]:justify-center">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-cyan font-bold text-brand-navy">
            {initial}
          </div>
          <div className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold text-sidebar-foreground">
              {user?.name ?? "مدير النظام"}
            </p>
            <p className="truncate text-xs text-sidebar-foreground/60">
              {user ? roleLabels[user.role] ?? user.role : ""}
            </p>
          </div>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="تسجيل الخروج" onClick={handleLogout}>
              <LogOut />
              <span>تسجيل الخروج</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}