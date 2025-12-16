import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import LiveIncidentMap from "@/components/ui/LiveIncidentMap";

const validRoles = ["superadmin", "admin", "coordinator", "responder", "user", "viewer"];

async function getIncidents() {
  try {
    const incidents = await prisma.incident.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        reporter: { select: { name: true } },
        agency: { select: { name: true } },
        _count: {
          select: { assignments: true, resourceAssignments: true, updates: true },
        },
      },
    });
    return incidents;
  } catch {
    return [];
  }
}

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

const typeIcons: Record<string, string> = {
  FLOOD: "🌊",
  LANDSLIDE: "⛰️",
  FIRE: "🔥",
  EARTHQUAKE: "📳",
  STORM: "🌪️",
  DROUGHT: "☀️",
  EPIDEMIC: "🏥",
  INDUSTRIAL_ACCIDENT: "🏭",
  TRANSPORT_ACCIDENT: "🚗",
  OTHER: "⚠️",
};

export default async function RoleIncidentsPage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  
  if (!validRoles.includes(role)) {
    notFound();
  }

  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const userRole = (session.user as { role?: string })?.role?.toLowerCase().replace("_", "");
  if (userRole !== role) {
    redirect(`/dashboard/${userRole}/incidents`);
  }

  const incidents = await getIncidents();
  const basePath = `/dashboard/${role}`;

  const mapIncidents = incidents
    .filter((inc) => inc.status !== "CLOSED" && inc.status !== "RESOLVED")
    .map((inc) => {
      const loc = inc.location as { lat?: number; lng?: number; address?: string; region?: string } | null;
      return {
        id: inc.id,
        type: inc.type,
        title: inc.title,
        severity: inc.severity,
        status: inc.status,
        location: {
          lat: loc?.lat || 0,
          lng: loc?.lng || 0,
          address: loc?.address,
          region: loc?.region,
        },
        createdAt: inc.createdAt.toISOString(),
      };
    })
    .filter((inc) => inc.location.lat !== 0 && inc.location.lng !== 0);

  const activeCount = incidents.filter((i) =>
    ["REPORTED", "VERIFYING", "ACTIVE", "CONTAINED"].includes(i.status)
  ).length;
  const criticalCount = incidents.filter(
    (i) => i.severity === "CRITICAL" && i.status !== "CLOSED" && i.status !== "RESOLVED"
  ).length;
  const resolvedCount = incidents.filter((i) => i.status === "RESOLVED" || i.status === "CLOSED").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Incidents</h1>
          <p className="text-foreground-muted">Manage and track all reported incidents</p>
        </div>
        <Link
          href={`${basePath}/incidents/new`}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Log New Incident
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-border p-4">
          <div className="text-2xl font-bold text-foreground">{activeCount}</div>
          <div className="text-sm text-foreground-muted">Active</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-4">
          <div className="text-2xl font-bold text-red-600">{criticalCount}</div>
          <div className="text-sm text-foreground-muted">Critical</div>
        </div>
        <div className="bg-white rounded-xl border border-border p-4">
          <div className="text-2xl font-bold text-green-600">{resolvedCount}</div>
          <div className="text-sm text-foreground-muted">Resolved</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Incident Map</h2>
          <span className="text-sm text-foreground-muted">{mapIncidents.length} active locations</span>
        </div>
        <LiveIncidentMap
          initialIncidents={mapIncidents}
          height="300px"
          linkPrefix={`${basePath}/incidents`}
          pollIntervalMs={15_000}
        />
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">All Incidents</h2>
          <span className="text-sm text-foreground-muted">{incidents.length} total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Incident
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Severity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Assigned
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Reported
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {incidents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-foreground-muted">
                    No incidents found
                  </td>
                </tr>
              ) : (
                incidents.map((incident) => {
                  const loc = incident.location as { address?: string; region?: string } | null;
                  return (
                    <tr key={incident.id} className="hover:bg-background-secondary transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{typeIcons[incident.type] || "⚠️"}</span>
                          <div>
                            <Link
                              href={`${basePath}/incidents/${incident.id}`}
                              className="font-medium text-foreground hover:text-primary transition-colors"
                            >
                              {incident.title}
                            </Link>
                            <p className="text-xs text-foreground-muted">{incident.type.replace(/_/g, " ")}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-foreground">{loc?.address || loc?.region || "—"}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium border ${severityColors[incident.severity]}`}
                        >
                          {incident.severity}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[incident.status]}`}>
                          {incident.status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-foreground">
                          {incident._count.assignments} staff, {incident._count.resourceAssignments} resources
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-foreground-muted">
                          {new Date(incident.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`${basePath}/incidents/${incident.id}`}
                          className="text-primary text-sm font-medium hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

