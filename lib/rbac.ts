import { redirect } from "next/navigation";

export type UserRole = "SUPER_ADMIN" | "ADMIN" | "COORDINATOR" | "RESPONDER" | "USER" | "VIEWER";

export function roleHomePath(role?: string) {
  switch (role) {
    case "SUPER_ADMIN":
      return "/dashboard/superadmin";
    case "ADMIN":
      return "/dashboard/admin";
    case "COORDINATOR":
      return "/dashboard/coordinator";
    case "RESPONDER":
      return "/dashboard/responder";
    case "USER":
      return "/dashboard/user";
    case "VIEWER":
      return "/dashboard/viewer";
    default:
      return "/dashboard/user";
  }
}

export function canAccessAnalytics(role?: string) {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "COORDINATOR";
}

export function canManageUsers(role?: string) {
  return role === "SUPER_ADMIN";
}

export function requireRole(options: { role?: string; allowed: UserRole[]; redirectTo?: string }) {
  const { role, allowed, redirectTo } = options;
  if (allowed.includes(role as UserRole)) return;
  redirect(redirectTo || roleHomePath(role));
}


