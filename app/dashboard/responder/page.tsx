import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

export default async function ResponderDashboardPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; name?: string; role?: string } | undefined;
  requireRole({ role: user?.role, allowed: ["RESPONDER"] });

  const basePath = "/dashboard/responder";

  const [myAssignments, activeAssignments, recentAlerts, recentNotifications] = await Promise.all([
    prisma.incidentAssignment.count({
      where: { userId: user?.id || "" },
    }),
    prisma.incidentAssignment.findMany({
      where: {
        userId: user?.id || "",
        incident: { status: { in: ["REPORTED", "VERIFYING", "ACTIVE", "CONTAINED"] } },
      },
      include: {
        incident: {
          select: {
            id: true,
            title: true,
            severity: true,
            status: true,
            location: true,
            type: true,
            createdAt: true,
          },
        },
      },
      orderBy: { assignedAt: "desc" },
      take: 5,
    }),
    prisma.alert.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { sender: { select: { name: true } } },
    }),
    prisma.notification.findMany({
      where: { userId: user?.id || "" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const severityColors: Record<string, string> = {
    LOW: "bg-green-100 text-green-800 border-green-200",
    MEDIUM: "bg-yellow-100 text-yellow-800 border-yellow-200",
    HIGH: "bg-orange-100 text-orange-800 border-orange-200",
    CRITICAL: "bg-red-100 text-red-800 border-red-200",
  };

  const statusColors: Record<string, string> = {
    REPORTED: "bg-blue-100 text-blue-800",
    VERIFYING: "bg-purple-100 text-purple-800",
    ACTIVE: "bg-red-100 text-red-800",
    CONTAINED: "bg-yellow-100 text-yellow-800",
    RESOLVED: "bg-green-100 text-green-800",
    CLOSED: "bg-gray-100 text-gray-800",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Responder Dashboard</h1>
        <p className="text-foreground-muted">Your assignments, active incidents, and quick access to resources.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{activeAssignments.length}</div>
          <div className="text-sm text-foreground-muted">Active Assignments</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{myAssignments}</div>
          <div className="text-sm text-foreground-muted">Total Assignments</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{recentNotifications.filter((n) => !n.isRead).length}</div>
          <div className="text-sm text-foreground-muted">Unread Notifications</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h2 className="font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`${basePath}/incidents`}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
          >
            View All Incidents
          </Link>
          <Link
            href={`${basePath}/resources`}
            className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors"
          >
            View Resources
          </Link>
          <Link
            href={`${basePath}/alerts`}
            className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors"
          >
            View Alerts
          </Link>
          <Link
            href="/dashboard/notifications"
            className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors"
          >
            Notifications
          </Link>
        </div>
      </div>

      {/* Active Assignments */}
      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">My Active Assignments</h2>
          <Link href={`${basePath}/incidents`} className="text-sm text-primary font-medium hover:underline">
            View all
          </Link>
        </div>
        <div className="divide-y divide-border">
          {activeAssignments.length === 0 ? (
            <div className="p-8 text-center text-foreground-muted">No active assignments yet.</div>
          ) : (
            activeAssignments.map((assignment) => {
              const loc = assignment.incident.location as { address?: string; region?: string } | null;
              return (
                <Link
                  key={assignment.id}
                  href={`${basePath}/incidents/${assignment.incident.id}`}
                  className="block p-5 hover:bg-background-secondary transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium border ${
                            severityColors[assignment.incident.severity] || "bg-gray-100 text-gray-800 border-gray-200"
                          }`}
                        >
                          {assignment.incident.severity}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[assignment.incident.status]}`}>
                          {assignment.incident.status.replace(/_/g, " ")}
                        </span>
                        <span className="text-xs text-foreground-muted">{assignment.incident.type.replace(/_/g, " ")}</span>
                      </div>
                      <div className="font-medium text-foreground mb-1">{assignment.incident.title}</div>
                      <div className="text-sm text-foreground-muted">
                        {loc?.address || loc?.region || "Location not specified"} • Role: {assignment.role.replace(/_/g, " ")}
                      </div>
                      <div className="text-xs text-foreground-muted mt-1">
                        Assigned: {new Date(assignment.assignedAt).toLocaleDateString("en-GB")}
                      </div>
                    </div>
                    <svg
                      className="w-5 h-5 text-foreground-muted shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Recent Alerts</h2>
          <Link href={`${basePath}/alerts`} className="text-sm text-primary font-medium hover:underline">
            View all
          </Link>
        </div>
        <div className="divide-y divide-border">
          {recentAlerts.length === 0 ? (
            <div className="p-8 text-center text-foreground-muted">No alerts yet.</div>
          ) : (
            recentAlerts.map((alert) => (
              <Link
                key={alert.id}
                href={`${basePath}/alerts`}
                className="block p-5 hover:bg-background-secondary transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground mb-1">{alert.title}</div>
                    <p className="text-sm text-foreground-muted line-clamp-2">{alert.message}</p>
                    <div className="text-xs text-foreground-muted mt-2">
                      By {alert.sender.name || "Unknown"} • {new Date(alert.createdAt).toLocaleString("en-GB")}
                    </div>
                  </div>
                  <svg
                    className="w-5 h-5 text-foreground-muted shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

