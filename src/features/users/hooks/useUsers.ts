import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { userQueryKeys, type usersApi } from "../api/users";
import { roleQueryKeys, type rolesApi } from "../api/roles";
import { demoRolesApi, demoUsersApi } from "../api/users.demo";
import { UserFieldError } from "../errors";
import type { UserStatus } from "../constants";
import { toApiError } from "@/shared/api";
import type { CreateUserRequest, UpdateUserRequest, UserListQuery } from "@/shared/types";

/**
 * Backend is not ready yet, so mock data is used.
 * When it is ready: import `usersApi` / `rolesApi` as values (remove `type`)
 * and replace the two lines below with `const api = usersApi;` and
 * `const rolesSource = rolesApi;`. Same method names and signatures.
 */
const api: typeof usersApi = demoUsersApi;
const rolesSource: typeof rolesApi = demoRolesApi;

export const useUsers = (params: UserListQuery) =>
  useQuery({
    queryKey: userQueryKeys.list(params),
    queryFn: () => api.list(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const useUser = (id: string | undefined) =>
  useQuery({
    queryKey: userQueryKeys.detail(id ?? ""),
    queryFn: () => {
      if (!id) throw new Error("A user ID is required.");
      return api.get(id);
    },
    enabled: Boolean(id),
  });

export const useRoles = () =>
  useQuery({
    queryKey: roleQueryKeys.all,
    queryFn: () => rolesSource.list(),
    staleTime: 10 * 60_000,
  });

function useUserMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<void>,
  successMessage: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: userQueryKeys.all });
      toast.success(successMessage);
    },
    onError: (error: unknown) => {
      // Field errors are shown under the field inside the form.
      if (error instanceof UserFieldError) return;
      toast.error(toApiError(error).message);
    },
  });
}

export const useCreateUser = () =>
  useUserMutation((input: CreateUserRequest) => api.create(input), "تمت إضافة الموظف.");

export const useUpdateUser = () =>
  useUserMutation(
    ({ id, input }: { id: string; input: UpdateUserRequest }) => api.update(id, input),
    "تم تحديث بيانات المستخدم.",
  );

export const useChangeUserRole = () =>
  useUserMutation(
    ({ id, roleId }: { id: string; roleId: string }) => api.update(id, { roleId }),
    "تم تغيير دور المستخدم.",
  );

export const useUpdateUserStatus = () =>
  useUserMutation(
    ({ id, status }: { id: string; status: UserStatus }) => api.updateStatus(id, { status }),
    "تم تحديث حالة المستخدم.",
  );
