import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canManageUsers } from "@/lib/rbac";
import UserManagementClient from "@/components/admin/UserManagementClient";

const validRoles = ["superadmin", "admin", "coordinator", "responder", "user", "viewer"];

export default async function RoleUsersPage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;

  if (!validRoles.includes(role)) {
    notFound();
  }

  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const userRole = (session.user as { role?: string })?.role;
  const userRoleLower = userRole?.toLowerCase().replace("_", "");

  if (userRoleLower !== role) {
    redirect(`/dashboard/${userRoleLower}/users`);
  }

  // Check if user can manage users
  if (!canManageUsers(userRole)) {
    redirect(`/dashboard/${userRoleLower}`);
  }

  const [users, agencies] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: { agency: { select: { id: true, name: true } } },
      take: 500,
    }),
    prisma.agency.findMany({ orderBy: { name: "asc" } }),
  ]);

  const usersData = users.map((u) => ({
    id: u.id,
    name: u.name || "",
    email: u.email,
    role: u.role,
    agencyId: u.agencyId,
    agencyName: u.agency?.name || null,
    phone: u.phone,
    isActive: u.isActive,
    emailVerified: u.emailVerified,
    createdAt: u.createdAt.toISOString(),
  }));

  const agencyOpts = agencies.map((a) => ({ id: a.id, name: a.name }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">User Management</h1>
          <p className="text-foreground-muted text-sm">Create, update, and deactivate users across the system.</p>
        </div>
      </div>

      <UserManagementClient users={usersData} agencies={agencyOpts} />
    </div>
  );
}

