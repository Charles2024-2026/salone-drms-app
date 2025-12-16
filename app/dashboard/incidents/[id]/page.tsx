import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import IncidentMapWrapper from "@/components/ui/IncidentMapWrapper";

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

const typeDetails: Record<string, { icon: string; label: string; color: string }> = {
  FLOOD: { icon: "🌊", label: "Flood", color: "bg-blue-50 border-blue-200" },
  LANDSLIDE: { icon: "⛰️", label: "Landslide", color: "bg-amber-50 border-amber-200" },
  FIRE: { icon: "🔥", label: "Fire", color: "bg-red-50 border-red-200" },
  EARTHQUAKE: { icon: "📳", label: "Earthquake", color: "bg-stone-50 border-stone-200" },
  STORM: { icon: "🌪️", label: "Storm", color: "bg-purple-50 border-purple-200" },
  DROUGHT: { icon: "☀️", label: "Drought", color: "bg-orange-50 border-orange-200" },
  EPIDEMIC: { icon: "🏥", label: "Disease Outbreak", color: "bg-green-50 border-green-200" },
  INDUSTRIAL_ACCIDENT: { icon: "🏭", label: "Industrial Accident", color: "bg-slate-50 border-slate-200" },
  TRANSPORT_ACCIDENT: { icon: "🚗", label: "Transport Accident", color: "bg-indigo-50 border-indigo-200" },
  OTHER: { icon: "⚠️", label: "Other Emergency", color: "bg-gray-50 border-gray-200" },
};

async function getIncident(id: string) {
  try {
    const incident = await prisma.incident.findUnique({
      where: { id },
      include: {
        reporter: { select: { id: true, name: true, email: true, phone: true } },
        agency: { select: { id: true, name: true } },
        assignments: {
          include: {
            user: { select: { id: true, name: true, role: true } },
          },
        },
        resourceAssignments: {
          include: {
            resource: { select: { id: true, name: true, type: true, status: true } },
          },
        },
        updates: {
          orderBy: { createdAt: "desc" },
          include: {
            user: { select: { name: true } },
          },
        },
        comments: {
          orderBy: { createdAt: "desc" },
          take: 10,
          include: {
            user: { select: { name: true } },
          },
        },
      },
    });
    return incident;
  } catch {
    return null;
  }
}

export default async function DashboardIncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const { id } = await params;
  const incident = await getIncident(id);

  if (!incident) {
    notFound();
  }

  const user = session.user as { name?: string; email?: string; role?: string; agency?: string };
  const location = incident.location as { lat?: number; lng?: number; address?: string; region?: string } | null;
  const casualties = incident.casualties as { injured?: number; deceased?: number; missing?: number; displaced?: number } | null;
  const typeInfo = typeDetails[incident.type] || typeDetails.OTHER;

  // Prepare incident data for the map
  const mapIncident = {
    id: incident.id,
    type: incident.type,
    title: incident.title,
    severity: incident.severity,
    status: incident.status,
    location: {
      lat: location?.lat || 0,
      lng: location?.lng || 0,
      address: location?.address,
      region: location?.region,
    },
    createdAt: incident.createdAt.toISOString(),
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb and Actions */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <Link
              href="/dashboard/incidents"
              className="inline-flex items-center gap-2 text-foreground-muted hover:text-foreground mb-2 text-sm"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Back to Incidents
            </Link>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl ${typeInfo.color} border flex items-center justify-center text-2xl`}>
                {typeInfo.icon}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">{incident.title}</h1>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${severityColors[incident.severity]}`}>
                    {incident.severity}
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColors[incident.status]}`}>
                    {incident.status.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background-secondary transition-colors">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
              </svg>
              Edit
            </button>
            <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add Update
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Map */}
            <div className="bg-white rounded-xl border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border">
                <h2 className="font-semibold text-foreground">Incident Location</h2>
              </div>
              {location?.lat && location?.lng ? (
                <IncidentMapWrapper
                  incidents={[mapIncident]}
                  height="350px"
                  singleIncident={true}
                />
              ) : (
                <div className="h-64 bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
                  <p className="text-foreground-muted text-sm">Location coordinates not available</p>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl border border-border p-6">
              <h2 className="font-semibold text-foreground mb-4">Description</h2>
              <p className="text-foreground-muted leading-relaxed">{incident.description}</p>
            </div>

            {/* Updates Timeline */}
            <div className="bg-white rounded-xl border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <h2 className="font-semibold text-foreground">Updates Timeline</h2>
                <span className="text-sm text-foreground-muted">{incident.updates.length} updates</span>
              </div>
              <div className="divide-y divide-border">
                {incident.updates.length === 0 ? (
                  <div className="p-6 text-center text-foreground-muted">
                    <p>No updates yet</p>
                  </div>
                ) : (
                  incident.updates.map((update) => (
                    <div key={update.id} className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-2 h-2 mt-2 rounded-full bg-primary shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-4 mb-2">
                            <h3 className="font-medium text-foreground">{update.title}</h3>
                            <span className="text-xs text-foreground-muted whitespace-nowrap">
                              {new Date(update.createdAt).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p className="text-sm text-foreground-muted">{update.description}</p>
                          {update.status && (
                            <span className={`inline-block mt-2 px-2 py-0.5 rounded text-xs font-medium ${statusColors[update.status]}`}>
                              Status changed to: {update.status.replace(/_/g, " ")}
                            </span>
                          )}
                          <p className="text-xs text-foreground-muted mt-2">
                            By {update.user.name}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Comments */}
            <div className="bg-white rounded-xl border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <h2 className="font-semibold text-foreground">Comments</h2>
                <span className="text-sm text-foreground-muted">{incident.comments.length} comments</span>
              </div>
              <div className="p-6">
                {/* Add comment form */}
                <div className="flex gap-3 mb-6">
                  <div className="h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center text-sm font-semibold shrink-0">
                    {user.name?.charAt(0) || "U"}
                  </div>
                  <div className="flex-1">
                    <textarea
                      placeholder="Add a comment..."
                      rows={2}
                      className="w-full rounded-lg border border-border bg-white px-4 py-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                    />
                    <div className="flex justify-end mt-2">
                      <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark transition-colors">
                        Post Comment
                      </button>
                    </div>
                  </div>
                </div>

                {/* Comments list */}
                <div className="space-y-4">
                  {incident.comments.length === 0 ? (
                    <p className="text-center text-foreground-muted text-sm">No comments yet</p>
                  ) : (
                    incident.comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <div className="h-8 w-8 rounded-full bg-background-secondary text-foreground-muted flex items-center justify-center text-xs font-semibold shrink-0">
                          {comment.user.name?.charAt(0) || "?"}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-foreground text-sm">{comment.user.name}</span>
                            <span className="text-xs text-foreground-muted">
                              {new Date(comment.createdAt).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p className="text-sm text-foreground-muted mt-1">{comment.text}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Key Information */}
            <div className="bg-white rounded-xl border border-border p-6">
              <h2 className="font-semibold text-foreground mb-4">Key Information</h2>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm text-foreground-muted">Incident Type</dt>
                  <dd className="mt-1 font-medium text-foreground flex items-center gap-2">
                    <span>{typeInfo.icon}</span>
                    {typeInfo.label}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-foreground-muted">Location</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {location?.address || location?.region || "Not specified"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-foreground-muted">Region</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {location?.region || "Not specified"}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-foreground-muted">Reported</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {new Date(incident.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-foreground-muted">Reported By</dt>
                  <dd className="mt-1 font-medium text-foreground">{incident.reporter.name}</dd>
                  <dd className="text-xs text-foreground-muted">{incident.reporter.email}</dd>
                </div>
                {incident.agency && (
                  <div>
                    <dt className="text-sm text-foreground-muted">Lead Agency</dt>
                    <dd className="mt-1 font-medium text-foreground">{incident.agency.name}</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Impact Summary */}
            {casualties && (casualties.injured || casualties.deceased || casualties.missing || casualties.displaced) && (
              <div className="bg-white rounded-xl border border-border p-6">
                <h2 className="font-semibold text-foreground mb-4">Impact Summary</h2>
                <div className="grid grid-cols-2 gap-3">
                  {casualties.injured !== undefined && casualties.injured > 0 && (
                    <div className="bg-orange-50 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-orange-700">{casualties.injured}</div>
                      <div className="text-xs text-orange-600">Injured</div>
                    </div>
                  )}
                  {casualties.deceased !== undefined && casualties.deceased > 0 && (
                    <div className="bg-red-50 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-red-700">{casualties.deceased}</div>
                      <div className="text-xs text-red-600">Deceased</div>
                    </div>
                  )}
                  {casualties.missing !== undefined && casualties.missing > 0 && (
                    <div className="bg-purple-50 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-purple-700">{casualties.missing}</div>
                      <div className="text-xs text-purple-600">Missing</div>
                    </div>
                  )}
                  {casualties.displaced !== undefined && casualties.displaced > 0 && (
                    <div className="bg-blue-50 rounded-lg p-3 text-center">
                      <div className="text-2xl font-bold text-blue-700">{casualties.displaced}</div>
                      <div className="text-xs text-blue-600">Displaced</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Affected Areas */}
            {incident.affectedAreas.length > 0 && (
              <div className="bg-white rounded-xl border border-border p-6">
                <h2 className="font-semibold text-foreground mb-4">Affected Areas</h2>
                <div className="flex flex-wrap gap-2">
                  {incident.affectedAreas.map((area, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-background-secondary rounded-full text-sm text-foreground"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Assigned Personnel */}
            <div className="bg-white rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-foreground">Assigned Personnel</h2>
                <button className="text-sm text-primary font-medium hover:underline">Manage</button>
              </div>
              {incident.assignments.length === 0 ? (
                <p className="text-sm text-foreground-muted text-center py-4">No personnel assigned</p>
              ) : (
                <div className="space-y-3">
                  {incident.assignments.map((assignment) => (
                    <div key={assignment.id} className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary-light text-primary flex items-center justify-center text-xs font-semibold">
                        {assignment.user.name?.charAt(0) || "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground text-sm truncate">{assignment.user.name}</p>
                        <p className="text-xs text-foreground-muted">{assignment.role.replace(/_/g, " ")}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Assigned Resources */}
            <div className="bg-white rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-foreground">Assigned Resources</h2>
                <button className="text-sm text-primary font-medium hover:underline">Manage</button>
              </div>
              {incident.resourceAssignments.length === 0 ? (
                <p className="text-sm text-foreground-muted text-center py-4">No resources assigned</p>
              ) : (
                <div className="space-y-3">
                  {incident.resourceAssignments.map((assignment) => (
                    <div key={assignment.id} className="flex items-center gap-3 p-3 bg-background-secondary rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground text-sm truncate">{assignment.resource.name}</p>
                        <p className="text-xs text-foreground-muted">{assignment.resource.type.replace(/_/g, " ")}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        assignment.releasedAt ? "bg-gray-100 text-gray-800" : "bg-green-100 text-green-800"
                      }`}>
                        {assignment.releasedAt ? "Released" : "Active"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
    </div>
  );
}

