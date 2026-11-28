import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  CheckCircle2,
  CircleSlash2,
  MoreHorizontal,
  PackageOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  useCreateService,
  useDeleteService,
  useService,
  useServices,
  useUpdateService,
  useUpdateServiceStatus,
} from "../hooks/useServices";
import { ServiceFormDialog } from "../components/ServiceFormDialog";
import { ServiceImage } from "../components/ServiceImage";
import type {
  DemoService as Service,
  DemoServiceInput as ServiceInput,
  ServiceStatus,
} from "@/shared/types";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/Button";
import { Input } from "@/shared/components/Input";
import { Skeleton } from "@/shared/components/Skeleton";
import { Card, CardContent } from "@/shared/components/Card";
import { Badge } from "@/shared/components/Badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/Dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/components/DropdownMenu";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/Tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/Table";

type ServiceFilter = "all" | ServiceStatus;

const dateFormatter = new Intl.DateTimeFormat("ar-u-nu-latn", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const services = useServices();
  const { data = [], isLoading, isError, refetch } = services;
  const create = useCreateService();
  const update = useUpdateService();
  const updateStatus = useUpdateServiceStatus();
  const deleteService = useDeleteService();
  const [filter, setFilter] = useState<ServiceFilter>("all");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(() => searchParams.get("create") === "1");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<Service | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const editing = useService(editingId, formOpen && Boolean(editingId));

  useEffect(() => {
    if (searchParams.get("create") !== "1") return;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("create");
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return data.filter((service) => {
      const matchesStatus = filter === "all" || service.status === filter;
      const matchesSearch =
        !term ||
        service.name.toLocaleLowerCase().includes(term) ||
        service.description?.toLocaleLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [data, filter, search]);

  const counts = {
    total: data.length,
    active: data.filter((service) => service.status === "ACTIVE").length,
    inactive: data.filter((service) => service.status === "INACTIVE").length,
  };

  const openNew = () => {
    setEditingId(null);
    setFormOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditingId(service.id);
    setFormOpen(true);
  };

  const closeForm = (open: boolean) => {
    setFormOpen(open);
    if (!open) setEditingId(null);
  };

  const saveService = async (
    input: ServiceInput,
    image?: string | null,
    status?: ServiceStatus,
  ) => {
    if (editingId) {
      await update.mutateAsync({ id: editingId, input, image, quiet: true });
      if (status && editing.data?.status !== status) {
        await updateStatus.mutateAsync({ id: editingId, status, quiet: true });
      }
      toast.success("تم تحديث الخدمة.");
    } else {
      await create.mutateAsync({ input, image });
    }
  };

  const changeStatus = () => {
    if (!statusTarget) return;
    const status: ServiceStatus = statusTarget.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    updateStatus.mutate(
      { id: statusTarget.id, status },
      { onSuccess: () => setStatusTarget(null) },
    );
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteService.mutate(
      { id: deleteTarget.id },
      { onSuccess: () => setDeleteTarget(null) },
    );
  };

  return (
    <>
      <div
        dir="rtl"
        className="service-scroll-context flex min-w-0 flex-col gap-5 px-4 pb-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 sm:px-6 lg:gap-6 lg:px-8"
      >
        <PageHeader
          flush
          title=" الخدمات"
          description="إدارة الخدمات المتاحة وحالتها من مكان واحد."
          actions={
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-brand-coral/30 bg-brand-coral/10 text-brand-coral">
                بيانات تجريبية
              </Badge>
              <Button onClick={openNew}>
                <Plus />
                إضافة خدمة
              </Button>
            </div>
          }
        />

        <section aria-label="ملخص الخدمات" className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "إجمالي الخدمات", value: counts.total, icon: PackageOpen },
            { label: "الخدمات النشطة", value: counts.active, icon: CheckCircle2 },
            { label: "الخدمات غير النشطة", value: counts.inactive, icon: CircleSlash2 },
          ].map(({ label, value, icon: Icon }, index) => (
            <Card
              key={label}
              className="border-border/70 bg-card/80 py-0 shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-500 motion-safe:fill-mode-both"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {isLoading || isError ? "—" : value.toLocaleString("ar-u-nu-latn")}
                  </p>
                </div>
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs value={filter} onValueChange={(value) => setFilter(value as ServiceFilter)}>
            <TabsList>
              <TabsTrigger value="all">كل الخدمات</TabsTrigger>
              <TabsTrigger value="ACTIVE">نشطة</TabsTrigger>
              <TabsTrigger value="INACTIVE">غير نشطة</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث باسم الخدمة أو وصفها"
              className="ps-9"
              aria-label="البحث في الخدمات"
            />
          </div>
        </section>

        {isLoading ? (
          <div className="space-y-3 rounded-xl border border-border/70 bg-card/70 p-5">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-14 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <p className="font-semibold text-destructive">
              {services.error instanceof Error ? services.error.message : "تعذّر تحميل الخدمات."}
            </p>
            <Button variant="outline" onClick={() => refetch()}>إعادة المحاولة</Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed p-12 text-center">
            <PackageOpen className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {data.length === 0 ? "لا توجد خدمات حتى الآن. أضف خدمتك الأولى." : "لا توجد خدمات تطابق البحث أو التصفية."}
            </p>
            {data.length === 0 && <Button onClick={openNew}><Plus />إضافة خدمة</Button>}
          </div>
        ) : (
          <section aria-label="جدول الخدمات" className="overflow-hidden rounded-xl border border-border/70 bg-card/75">
           
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="min-w-64 text-right">الخدمة</TableHead>
                  <TableHead className="min-w-28 text-right">الحالة</TableHead>
                  <TableHead className="min-w-36 text-right">تاريخ الإنشاء</TableHead>
                  <TableHead className="w-16 text-center">إجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((service, index) => (
                  <TableRow
                    key={service.id}
                    className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:fill-mode-both"
                    style={{ animationDelay: `${index * 35}ms` }}
                  >
                    <TableCell className="min-w-64 whitespace-normal py-3">
                      <button
                        type="button"
                        onClick={() => openEdit(service)}
                        aria-label={`تعديل ${service.name}`}
                        className="group flex w-full items-center gap-3 rounded-lg text-start outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ServiceImage serviceId={service.id} />
                        <div className="min-w-0">
                          <p className="font-semibold transition-colors group-hover:text-primary">
                            {service.name}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {service.description || "لا يوجد وصف لهذه الخدمة."}
                          </p>
                        </div>
                      </button>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={service.status === "ACTIVE" ? "default" : "secondary"}
                        className={service.status === "ACTIVE" ? "bg-emerald-600 text-white hover:bg-emerald-600" : ""}
                      >
                        {service.status === "ACTIVE" ? "نشطة" : "غير نشطة"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {service.createdAt
                        ? dateFormatter.format(new Date(service.createdAt))
                        : "—"}
                    </TableCell>
                    <TableCell className="text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`إجراءات ${service.name}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEdit(service)}>
                            <Pencil />تعديل الخدمة
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setStatusTarget(service)}>
                            {service.status === "ACTIVE" ? <CircleSlash2 /> : <CheckCircle2 />}
                            {service.status === "ACTIVE" ? "تعطيل الخدمة" : "تفعيل الخدمة"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDeleteTarget(service)}
                          >
                            <Trash2 />حذف من العرض التجريبي
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        )}
      </div>

      {formOpen && !editingId && (
        <ServiceFormDialog
          key="new-service"
          open
          onOpenChange={closeForm}
          service={null}
          onSubmit={saveService}
        />
      )}
      {editingId && formOpen && editing.data && !editing.isError && (
        <ServiceFormDialog
          key={`edit-${editingId}`}
          open
          onOpenChange={closeForm}
          service={editing.data}
          onSubmit={saveService}
        />
      )}
      {editingId && formOpen && (editing.isLoading || editing.isError || !editing.data) && (
        <Dialog open onOpenChange={closeForm}>
          <DialogContent dir="rtl" className="sm:max-w-lg">
            {editing.isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : (
              <div className="space-y-4">
                <DialogHeader>
                  <DialogTitle>تعذّر تحميل بيانات الخدمة</DialogTitle>
                  <DialogDescription>حاول مرة أخرى أو أغلق النافذة.</DialogDescription>
                </DialogHeader>
                <Button variant="outline" onClick={() => void editing.refetch()}>إعادة المحاولة</Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}

      <Dialog open={Boolean(statusTarget)} onOpenChange={(open) => !open && setStatusTarget(null)}>
        <DialogContent dir="rtl" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {statusTarget?.status === "ACTIVE" ? "تعطيل الخدمة؟" : "تفعيل الخدمة؟"}
            </DialogTitle>
            <DialogDescription>
              {statusTarget?.status === "ACTIVE"
                ? `سيتم إيقاف «${statusTarget.name}» عن الظهور كخدمة نشطة.`
                : `سيتم تفعيل «${statusTarget?.name}» من جديد.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusTarget(null)}>إلغاء</Button>
            <Button onClick={changeStatus} disabled={updateStatus.isPending}>
              {updateStatus.isPending ? "جارٍ التحديث..." : "تأكيد"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent dir="rtl" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>حذف الخدمة </DialogTitle>
            <DialogDescription>
              سيتم حذف «{deleteTarget?.name}» من بيانات العرض الحالية فقط. لا يوجد مسار حذف لهذه الخدمة في Swagger، ولن يُرسل طلب إلى الباك إند.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleteService.isPending}>
              إلغاء
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleteService.isPending}>
              <Trash2 />
              {deleteService.isPending ? "جارٍ الحذف..." : "حذف تجريبي"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
