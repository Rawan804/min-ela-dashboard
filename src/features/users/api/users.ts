import { axiosClient } from "@/shared/api";
import type {
  CreateUserRequest,
  UpdateUserRequest,
  UpdateUserStatusRequest,
  User,
  UserListQuery,
} from "@/shared/types";

export const userQueryKeys = {
  all: ["users"] as const,
  lists: () => [...userQueryKeys.all, "list"] as const,
  list: (params: UserListQuery = {}) => [...userQueryKeys.lists(), params] as const,
  details: () => [...userQueryKeys.all, "detail"] as const,
  detail: (userId: string) => [...userQueryKeys.details(), userId] as const,
};

export const usersApi = {
  async list(params: UserListQuery = {}): Promise<User[]> {
    const response = await axiosClient.get<User[]>("/admin/users", { params });
    return response.data;
  },

  async create(input: CreateUserRequest): Promise<void> {
    await axiosClient.post<void>("/admin/users", input);
  },

  async get(userId: string): Promise<User> {
    const response = await axiosClient.get<User>(
      `/admin/users/${encodeURIComponent(userId)}`,
    );
    return response.data;
  },

  async update(userId: string, input: UpdateUserRequest): Promise<void> {
    await axiosClient.patch<void>(`/admin/users/${encodeURIComponent(userId)}`, input);
  },

  async updateStatus(userId: string, input: UpdateUserStatusRequest): Promise<void> {
    await axiosClient.patch<void>(
      `/admin/users/${encodeURIComponent(userId)}/status`,
      input,
    );
  },
};
