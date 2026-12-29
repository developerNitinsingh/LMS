import type { User } from "../types";

export function canManageCourses(user: User | null): boolean {
  return user?.role === "mentor" || user?.role === "admin";
}

export function accountRoleLabel(user: User): string {
  if (user.role === "admin") return "Administrator";
  if (user.role === "mentor") return "Mentor";
  return "Student";
}
