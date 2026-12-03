import { useState } from "react";
import { ChevronLeft, Lock, ShieldCheck, UserRound } from "lucide-react";
import { useRoles } from "../hooks/useStaff";
import { RoleGrantsDialog } from "../components/RoleGrantsDialog";
import { PermissionsRegistry } from "../components/PermissionsRegistry";
import { PageScrollFade } from "../components/PageScrollFade";
import { permissionScopeLabels, roleMeta, roleRequiresWarehouse } from "../constants";
import type { Role } from "../types";
import { toApiError } from "@/shared/api";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { Skeleton } from "@/shared/components/Skeleton";
import { Card, CardContent } from "@/shared/components/Card";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/Tabs";

type Tab = "roles" | "permissions";

export default function RolesPage() {
  const roles = useRoles();
  const [tab, setTab] = useState<Tab>("roles");
  const [selected, setSelected] = useState<Role | null>(null);
  const { data = [], isLoading, isError, refetch } = roles;

  return (
    <>
      <div
        dir="rtl"
        className="flex min-w-0 flex-col gap-5 px-4 pb-24 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:px-6 lg:gap-6 lg:px-8"
      >
        <PageHeader
          flush
          title="الأدوار"
          description="الأدوار الخمسة وصلاحياتها ونطاق كل صلاحية."
          actions={
            <Badge variant="outline" className="border-brand-coral/30 bg-brand-coral/10 text-brand-coral">
              بيانات تجريبية
            </Badge>
          }
        />

        <p className="flex items-start gap-2 rounded-xl border border-border/70 bg-muted/40 p-3 text-sm leading-relaxed text-muted-foreground">
          <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          الأدوار ثابتة والمنح تُدار من النظام. هذه الشاشة للعرض والتدقيق فقط، ولا يمكن إنشاء أدوار
          أو تعديل صلاحياتها.
        </p>

        <div className="staff-no-scrollbar min-w-0 overflow-x-auto">
          <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)}>
            <TabsList>
              <TabsTrigger value="roles">الأدوار</TabsTrigger>
              <TabsTrigger value="permissions">سجل الصلاحيات</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {tab === "permissions" ? (
          <PermissionsRegistry />
        ) : isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4].map((card) => (
              <Skeleton key={card} className="h-44 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <p className="font-semibold text-destructive">
              {roles.error ? toApiError(roles.error).message : "تعذّر تحميل الأدوار."}
            </p>
            <Button variant="outline" onClick={() => refetch()}>
              إعادة المحاولة
            </Button>
          </div>
        ) : data.length === 0 ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <ShieldCheck className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">لا توجد أدوار لعرضها.</p>
          </div>
        ) : (
          <section aria-label="الأدوار" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.map((role, index) => {
              const Icon = role.category === "CUSTOMER" ? UserRound : ShieldCheck;
              const meta = roleMeta[role.code];
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelected(role)}
                  aria-label={`عرض صلاحيات دور ${role.name}`}
                  className="group rounded-xl text-start outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:fill-mode-both"
                  style={{ animationDelay: `${index * 35}ms` }}
                >
                  <Card className="h-full border-border/70 bg-card/80 py-0 shadow-none transition-colors group-hover:bg-muted/50">
                    <CardContent className="flex h-full flex-col gap-4 p-5">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"
                        >
                          <Icon className="size-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold">{role.name}</p>
                          <p dir="ltr" className="mt-0.5 truncate text-end text-xs text-muted-foreground">
                            {role.code}
                          </p>
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {meta.description}
                      </p>

                      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                        <Badge variant="outline">{permissionScopeLabels[meta.scope]}</Badge>
                        {role.category === "STAFF" ? (
                          <Badge variant="outline">
                            {roleRequiresWarehouse(role.code) ? "يتطلب مستودعاً" : "المستودع اختياري"}
                          </Badge>
                        ) : (
                          <Badge variant="outline">حساب عميل</Badge>
                        )}
                        <span className="ms-auto flex items-center gap-1 text-xs text-muted-foreground">
                          الصلاحيات
                          <ChevronLeft aria-hidden="true" className="size-3.5" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </button>
              );
            })}
          </section>
        )}

        <PageScrollFade />
      </div>

      {selected && (
        <RoleGrantsDialog
          key={`role-${selected.id}`}
          role={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
