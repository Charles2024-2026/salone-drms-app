import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { name?: string; role?: string; agency?: any } | undefined;
  requireRole({ role: user?.role, allowed: ["ADMIN"] });

  const [activeIncidents, deployedResources, alerts24h] = await Promise.all([
    prisma.incident.count({ where: { status: { in: ["REPORTED", "VERIFYING", "ACTIVE", "CONTAINED"] } } }),
    prisma.resource.count({ where: { status: "DEPLOYED" } }),
    prisma.alert.count({ where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-foreground-muted">Administrative overview for operations and coordination.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{activeIncidents}</div>
          <div className="text-sm text-foreground-muted">Active incidents</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{deployedResources}</div>
          <div className="text-sm text-foreground-muted">Resources deployed</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{alerts24h}</div>
          <div className="text-sm text-foreground-muted">Alerts (24h)</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-2">Operations</h2>
          <p className="text-sm text-foreground-muted mb-4">Manage incidents, resources, and broadcast alerts.</p>
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/incidents" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors">
              Incidents
            </Link>
            <Link href="/dashboard/resources" className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors">
              Resources
            </Link>
            <Link href="/dashboard/alerts" className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors">
              Alerts
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-2">Risk & planning (ML)</h2>
          <p className="text-sm text-foreground-muted mb-4">Use prediction to stage resources and staff ahead of events.</p>
          <Link href="/dashboard/analytics" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors">
            Open analytics
          </Link>
        </div>
      </div>
    </div>
  );
}


