import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import UserManagementClient from "@/components/admin/UserManagementClient";

export default async function SuperAdminUsersPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/dashboard/superadmin/users");

  const user = session.user as { role?: string };
  if (user.role !== "SUPER_ADMIN") redirect("/dashboard");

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
    <div className="py-6 space-y-6">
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

