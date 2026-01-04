import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

export default async function UserDashboardPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; name?: string; role?: string } | undefined;
  requireRole({ role: user?.role, allowed: ["USER"] });

  const basePath = "/dashboard/user";

  const [myReports, recentAlerts, recentNotifications] = await Promise.all([
    prisma.incident.findMany({
      where: { reporterId: user?.id || "" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        severity: true,
        status: true,
        location: true,
        type: true,
        createdAt: true,
      },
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
        <h1 className="text-2xl font-bold text-foreground">User Dashboard</h1>
        <p className="text-foreground-muted">Report incidents, view your reports, and stay informed about alerts.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{myReports.length}</div>
          <div className="text-sm text-foreground-muted">My Reports</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{recentAlerts.length}</div>
          <div className="text-sm text-foreground-muted">Recent Alerts</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-5">
          <div className="text-2xl font-bold text-foreground">{recentNotifications.filter((n) => !n.isRead).length}</div>
          <div className="text-sm text-foreground-muted">Unread Notifications</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-2">Report an Incident</h2>
          <p className="text-sm text-foreground-muted mb-4">Submit a new incident report with location and details.</p>
          <Link
            href="/report"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Report Incident
          </Link>
        </div>
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-2">Public Situation Map</h2>
          <p className="text-sm text-foreground-muted mb-4">View the current incident situation across Sierra Leone.</p>
          <Link
            href="/situation"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            View Situation Map
          </Link>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="bg-white rounded-xl border border-border p-6">
        <h2 className="font-semibold text-foreground mb-4">Browse</h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`${basePath}/incidents`}
            className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors"
          >
            View Incidents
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

      {/* My Reports */}
      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">My Incident Reports</h2>
          <Link href={`${basePath}/incidents`} className="text-sm text-primary font-medium hover:underline">
            View all
          </Link>
        </div>
        <div className="divide-y divide-border">
          {myReports.length === 0 ? (
            <div className="p-8 text-center text-foreground-muted">
              <p className="mb-4">You haven't reported any incidents yet.</p>
              <Link
                href="/report"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
              >
                Report Your First Incident
              </Link>
            </div>
          ) : (
            myReports.map((incident) => {
              const loc = incident.location as { address?: string; region?: string } | null;
              return (
                <Link
                  key={incident.id}
                  href={`${basePath}/incidents/${incident.id}`}
                  className="block p-5 hover:bg-background-secondary transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium border ${
                            severityColors[incident.severity] || "bg-gray-100 text-gray-800 border-gray-200"
                          }`}
                        >
                          {incident.severity}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[incident.status]}`}>
                          {incident.status.replace(/_/g, " ")}
                        </span>
                        <span className="text-xs text-foreground-muted">{incident.type.replace(/_/g, " ")}</span>
                      </div>
                      <div className="font-medium text-foreground mb-1">{incident.title}</div>
                      <div className="text-sm text-foreground-muted">{loc?.address || loc?.region || "Location not specified"}</div>
                      <div className="text-xs text-foreground-muted mt-1">
                        Reported: {new Date(incident.createdAt).toLocaleDateString("en-GB")}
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
