import { useMemo } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { staffQueryKeys, type staffApi } from "../api/staff";
import { roleQueryKeys, type rolesApi } from "../api/roles";
import { warehouseQueryKeys, type warehousesApi } from "../api/warehouses";
import {
  demoIdentityHints,
  demoRolesApi,
  demoStaffApi,
  demoWarehousesApi,
} from "../api/staff.demo";
import { StaffFieldError } from "../errors";
import { toApiError } from "@/shared/api";
import type {
  ChangeStaffRoleRequest,
  ChangeStaffWarehouseRequest,
  CreateStaffRequest,
  PermissionListQuery,
  Staff,
  StaffList,
  StaffListQuery,
  StaffStatus,
  StaffView,
} from "../types";

/**
 * Backend is not ready yet, so mock data is used.
 * When it is ready: import `staffApi` / `rolesApi` / `warehousesApi` as values
 * (remove `type`) and replace the lines below with `const api = staffApi;`,
 * `const rolesSource = rolesApi;`, `const warehousesSource = warehousesApi;`
 * and `export const getIdentityHints = (): string[] => [];`.
 * Same method names and signatures.
 */
const api: typeof staffApi = demoStaffApi;
const rolesSource: typeof rolesApi = demoRolesApi;
const warehousesSource: typeof warehousesApi = demoWarehousesApi;

/** Demo only: identities the create form suggests so the flow can be tried. */
export const getIdentityHints = demoIdentityHints;

export const useStaffList = (params: StaffListQuery) =>
  useQuery({
    queryKey: staffQueryKeys.list(params),
    queryFn: () => api.list(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const useStaffMember = (id: string | undefined) =>
  useQuery({
    queryKey: staffQueryKeys.detail(id ?? ""),
    queryFn: () => {
      if (!id) throw new Error("A staff ID is required.");
      return api.get(id);
    },
    enabled: Boolean(id),
    retry: false,
  });

/** The five fixed roles. They never change while the app runs. */
export const useRoles = () =>
  useQuery({
    queryKey: roleQueryKeys.list(),
    queryFn: () => rolesSource.list(),
    staleTime: 60 * 60_000,
  });

/** Same cache as `useRoles`, without the CUSTOMER role. */
export const useStaffRoles = () =>
  useQuery({
    queryKey: roleQueryKeys.list(),
    queryFn: () => rolesSource.list(),
    staleTime: 60 * 60_000,
    select: (roles) => roles.filter((role) => role.category === "STAFF"),
  });

export const useRoleGrants = (roleId: number | undefined) =>
  useQuery({
    queryKey: roleQueryKeys.grants(roleId ?? 0),
    queryFn: () => {
      if (roleId === undefined) throw new Error("A role ID is required.");
      return rolesSource.grants(roleId);
    },
    enabled: roleId !== undefined,
    staleTime: 10 * 60_000,
    retry: false,
  });

export const usePermissionsRegistry = (params: PermissionListQuery) =>
  useQuery({
    queryKey: roleQueryKeys.registry(params),
    queryFn: () => rolesSource.permissions(params),
    placeholderData: keepPreviousData,
    staleTime: 10 * 60_000,
  });

/** code -> Arabic name, to label the grants. Falls back to the code when a name is missing. */
export const usePermissionNames = () => {
  const registry = useQuery({
    queryKey: roleQueryKeys.registry({ limit: 100 }),
    queryFn: () => rolesSource.permissions({ limit: 100 }),
    staleTime: 10 * 60_000,
  });
  return useMemo(() => {
    const names = new Map((registry.data?.data ?? []).map((item) => [item.code, item.name]));
    return (code: string) => names.get(code) ?? code;
  }, [registry.data]);
};

export const useWarehouses = () =>
  useQuery({
    queryKey: warehouseQueryKeys.all,
    queryFn: () => warehousesSource.list(),
    staleTime: 5 * 60_000,
  });

/** id -> warehouse name ("—" when there is none). */
export const useWarehouseLookup = () => {
  const { data } = useWarehouses();
  return useMemo(() => {
    const names = new Map((data ?? []).map((item) => [item.id, item.name]));
    return (id: string | null) => (id ? (names.get(id) ?? "—") : "—");
  }, [data]);
};

/** Merges the answer of a command (`StaffView`, no name in it) into the cached staff. */
function applyStaffView(queryClient: QueryClient, view: StaffView) {
  const merge = (item: Staff): Staff =>
    item.id === view.userId
      ? {
          ...item,
          role: view.role,
          status: view.status,
          employeeNo: view.employeeNo,
          warehouseId: view.warehouseId,
        }
      : item;
  queryClient.setQueryData<Staff>(staffQueryKeys.detail(view.userId), (old) =>
    old ? merge(old) : old,
  );
  queryClient.setQueriesData<StaffList>({ queryKey: staffQueryKeys.lists() }, (old) =>
    old ? { ...old, data: old.data.map(merge) } : old,
  );
}

function applyStaff(queryClient: QueryClient, staff: Staff) {
  queryClient.setQueryData(staffQueryKeys.detail(staff.id), staff);
  queryClient.setQueriesData<StaffList>({ queryKey: staffQueryKeys.lists() }, (old) =>
    old ? { ...old, data: old.data.map((item) => (item.id === staff.id ? staff : item)) } : old,
  );
}

export const useCreateStaff = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      input,
      idempotencyKey,
    }: {
      input: CreateStaffRequest;
      idempotencyKey: string;
    }) => api.create(input, idempotencyKey),
    onSuccess: async (view) => {
      await queryClient.invalidateQueries({ queryKey: staffQueryKeys.all });
      toast.success(`تم إنشاء الموظف ${view.employeeNo}.`);
    },
    onError: (error: unknown) => {
      // Field errors are shown under the field inside the form.
      if (error instanceof StaffFieldError) {
        // The chosen warehouse is no longer available: reload the list.
        if (error.fields.warehouseId) {
          void queryClient.invalidateQueries({ queryKey: warehouseQueryKeys.all });
        }
        return;
      }
      toast.error(toApiError(error).message);
    },
  });
};

export const useUpdateStaffStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: StaffStatus; reason: string }) =>
      api.updateStatus(id, { status, reason }),
    onSuccess: async (staff) => {
      // The response is the updated account: refresh the screens from it.
      applyStaff(queryClient, staff);
      await queryClient.invalidateQueries({ queryKey: staffQueryKeys.lists() });
      toast.success("تم تحديث حالة الحساب.");
    },
    onError: (error: unknown) => {
      // The reason error is shown under the reason field inside the dialog.
      if (error instanceof StaffFieldError) return;
      toast.error(toApiError(error).message);
    },
  });
};

/**
 * `warehouseId` is only sent when the new role needs a warehouse and the member has none:
 * the warehouse is set first (valid for every role), then the role is changed.
 */
export const useChangeStaffRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      warehouseId,
      ...input
    }: { id: string; warehouseId?: string } & ChangeStaffRoleRequest) => {
      if (warehouseId) await api.changeWarehouse(id, { warehouseId, reason: input.reason });
      return api.changeRole(id, input);
    },
    onSuccess: (view) => {
      applyStaffView(queryClient, view);
      toast.success(`تم تغيير دور الموظف إلى «${view.role.name}».`);
    },
    onError: (error: unknown) => {
      // Role / warehouse / reason errors are shown inside the dialog.
      if (error instanceof StaffFieldError) {
        if (error.fields.warehouseId) {
          void queryClient.invalidateQueries({ queryKey: warehouseQueryKeys.all });
        }
        return;
      }
      toast.error(toApiError(error).message);
    },
    // Also after a failure: the first of the two calls may have succeeded.
    onSettled: () => queryClient.invalidateQueries({ queryKey: staffQueryKeys.all }),
  });
};

export const useChangeStaffWarehouse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string } & ChangeStaffWarehouseRequest) =>
      api.changeWarehouse(id, input),
    onSuccess: (view) => {
      applyStaffView(queryClient, view);
      toast.success("تم تغيير مستودع الموظف.");
    },
    onError: (error: unknown) => {
      if (error instanceof StaffFieldError) {
        if (error.fields.warehouseId) {
          void queryClient.invalidateQueries({ queryKey: warehouseQueryKeys.all });
        }
        return;
      }
      toast.error(toApiError(error).message);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: staffQueryKeys.all }),
  });
};
