import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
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
        agency: { select: { name: true } },
        updates: {
          orderBy: { createdAt: "desc" },
          take: 5,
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

export default async function PublicIncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const incident = await getIncident(id);

  if (!incident) {
    notFound();
  }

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
    <>
      {/* Header */}
      <section className="bg-gradient-to-r from-accent to-primary py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/situation"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 text-sm"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to Situation Overview
          </Link>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className={`w-14 h-14 rounded-xl ${typeInfo.color} border flex items-center justify-center text-3xl`}>
                {typeInfo.icon}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${severityColors[incident.severity]}`}>
                    {incident.severity}
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColors[incident.status]}`}>
                    {incident.status.replace(/_/g, " ")}
                  </span>
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-white">{incident.title}</h1>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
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
            {incident.updates.length > 0 && (
              <div className="bg-white rounded-xl border border-border overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <h2 className="font-semibold text-foreground">Recent Updates</h2>
                </div>
                <div className="divide-y divide-border">
                  {incident.updates.map((update) => (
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
                          <p className="text-xs text-foreground-muted mt-2">
                            Updated by {update.user.name}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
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
                {incident.agency && (
                  <div>
                    <dt className="text-sm text-foreground-muted">Lead Agency</dt>
                    <dd className="mt-1 font-medium text-foreground">{incident.agency.name}</dd>
                  </div>
                )}
              </dl>
            </div>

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

            {/* Casualties (if available) */}
            {casualties && (casualties.injured || casualties.deceased || casualties.missing || casualties.displaced) && (
              <div className="bg-white rounded-xl border border-border p-6">
                <h2 className="font-semibold text-foreground mb-4">Impact Summary</h2>
                <div className="grid grid-cols-2 gap-4">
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

            {/* Emergency CTA */}
            <div className="bg-danger-light rounded-xl p-6 border border-danger/20">
              <h3 className="font-semibold text-danger mb-2">Need Help?</h3>
              <p className="text-sm text-foreground-muted mb-4">
                If you are affected by this incident or have additional information to share, please contact emergency services.
              </p>
              <a
                href="tel:117"
                className="inline-flex items-center justify-center gap-2 w-full rounded-lg bg-danger px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                Call 117 Emergency
              </a>
            </div>

            {/* Report Similar */}
            <div className="bg-primary-light rounded-xl p-6 border border-primary/20">
              <h3 className="font-semibold text-primary mb-2">See Something Similar?</h3>
              <p className="text-sm text-foreground-muted mb-4">
                Help us respond faster by reporting new incidents or updates.
              </p>
              <Link
                href="/report"
                className="inline-flex items-center justify-center gap-2 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
              >
                Report an Incident
              </Link>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-foreground-muted text-center mt-8">
          This information is provided for public awareness. For official updates, contact NDMA or your local authorities.
          Last updated: {new Date(incident.updatedAt).toLocaleString("en-GB")}
        </p>
      </div>
    </>
  );
}

