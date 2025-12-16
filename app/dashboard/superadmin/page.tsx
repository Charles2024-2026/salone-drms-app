import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

export default async function SuperAdminDashboardPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { name?: string; role?: string } | undefined;
  requireRole({ role: user?.role, allowed: ["SUPER_ADMIN"] });

  const [usersCount, incidentsActive, alerts24h] = await Promise.all([
    prisma.user.count(),
    prisma.incident.count({ where: { status: { in: ["REPORTED", "VERIFYING", "ACTIVE", "CONTAINED"] } } }),
    prisma.alert.count({ where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Super Admin Dashboard</h1>
        <p className="text-foreground-muted">System-wide operations overview and administration.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{usersCount}</div>
          <div className="text-sm text-foreground-muted">Users</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{incidentsActive}</div>
          <div className="text-sm text-foreground-muted">Active incidents</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{alerts24h}</div>
          <div className="text-sm text-foreground-muted">Alerts (24h)</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-2">User & role management</h2>
          <p className="text-sm text-foreground-muted mb-4">Create users, assign roles, and manage activation status.</p>
          <Link href="/dashboard/superadmin/users" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors">
            Manage users
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-2">Risk & planning (ML)</h2>
          <p className="text-sm text-foreground-muted mb-4">View probabilistic flood/landslide risk and short-term incident load forecasts.</p>
          <Link href="/dashboard/analytics" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors">
            Open analytics
          </Link>
        </div>
      </div>
    </div>
  );
}


