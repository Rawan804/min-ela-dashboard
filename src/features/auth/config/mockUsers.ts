import type { AuthUser } from "@/shared/types";

type MockUserCredential = {
  email: string;
  password: string;
  user: AuthUser;
};

export const MOCK_USERS: MockUserCredential[] = [
  {
    email: "admin@minela.com",
    password: "123456",
    user: {
      id: "1",
      name: "مدير النظام",
      role: "admin",
      permissions: ["pricing.manage", "user.manage", "audit.read"],
    },
  },
];
