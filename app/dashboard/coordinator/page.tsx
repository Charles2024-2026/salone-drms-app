import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

export default async function CoordinatorDashboardPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; name?: string; role?: string } | undefined;
  requireRole({ role: user?.role, allowed: ["COORDINATOR"] });

  const [assignedIncidents, activeIncidents] = await Promise.all([
    prisma.incidentAssignment.count({ where: { userId: user?.id || "", incident: { status: { in: ["REPORTED", "VERIFYING", "ACTIVE", "CONTAINED"] } } } }),
    prisma.incident.count({ where: { status: { in: ["REPORTED", "VERIFYING", "ACTIVE", "CONTAINED"] } } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Coordinator Dashboard</h1>
        <p className="text-foreground-muted">Coordinate response efforts, assignments, and situational awareness.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{assignedIncidents}</div>
          <div className="text-sm text-foreground-muted">Your active assignments</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{activeIncidents}</div>
          <div className="text-sm text-foreground-muted">Active incidents (nationwide)</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border p-6">
        <h2 className="font-semibold text-foreground mb-2">Quick actions</h2>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/incidents" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors">
            View incidents
          </Link>
          <Link href="/dashboard/alerts/new" className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors">
            Send alert
          </Link>
          <Link href="/dashboard/analytics" className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors">
            Risk & planning
          </Link>
        </div>
      </div>
    </div>
  );
}


