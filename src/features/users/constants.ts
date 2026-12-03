import type { User } from "@/shared/types";

export type UserRole = NonNullable<User["role"]>;
export type UserStatus = "ACTIVE" | "INACTIVE";

export const PAGE_SIZE = 20;
export const MIN_PASSWORD_LENGTH = 8;

export const USER_STATUSES: UserStatus[] = ["ACTIVE", "INACTIVE"];

export const userStatusLabels: Record<UserStatus, string> = {
  ACTIVE: "نشط",
  INACTIVE: "غير نشط",
};

export const isUserStatus = (value: string | null): value is UserStatus =>
  value !== null && (USER_STATUSES as string[]).includes(value);

export const dateFormatter = new Intl.DateTimeFormat("ar-u-nu-latn", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/**
 * The swagger does not define the shape of the logged-in user, so the match is
 * loose: by id, or by e-mail. Used to stop an admin from deactivating themselves.
 */
export function isCurrentUser(authUser: unknown, user: User): boolean {
  const current = authUser as { id?: string; email?: string } | null | undefined;
  if (!current) return false;
  if (current.id && current.id === user.id) return true;
  return Boolean(current.email && current.email.toLowerCase() === user.email.toLowerCase());
}
