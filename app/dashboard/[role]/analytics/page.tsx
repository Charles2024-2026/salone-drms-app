import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { canAccessAnalytics } from "@/lib/rbac";
import AnalyticsClient from "./AnalyticsClient";

const validRoles = ["superadmin", "admin", "coordinator", "responder", "user", "viewer"];

export default async function RoleAnalyticsPage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;

  if (!validRoles.includes(role)) {
    notFound();
  }

  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const userRole = (session.user as { role?: string })?.role;
  const userRoleLower = userRole?.toLowerCase().replace("_", "");

  if (userRoleLower !== role) {
    redirect(`/dashboard/${userRoleLower}/analytics`);
  }

  // Check if user can access analytics
  if (!canAccessAnalytics(userRole)) {
    redirect(`/dashboard/${userRoleLower}`);
  }

  return <AnalyticsClient />;
}

