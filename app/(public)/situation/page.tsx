import { prisma } from "@/lib/prisma";
import Link from "next/link";
import LiveIncidentMap from "@/components/ui/LiveIncidentMap";

async function getSituationData() {
  try {
    const [incidents, weatherAlerts] = await Promise.all([
      prisma.incident.findMany({
        where: { status: { in: ["REPORTED", "VERIFYING", "ACTIVE", "CONTAINED"] } },
        select: {
          id: true,
          type: true,
          title: true,
          severity: true,
          status: true,
          location: true,
          createdAt: true,
          affectedAreas: true,
        },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      prisma.weatherAlert.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

    // Count by region
    const regionCounts: Record<string, number> = {};
    incidents.forEach((inc) => {
      const loc = inc.location as { region?: string } | null;
      const region = loc?.region || "Unknown";
      regionCounts[region] = (regionCounts[region] || 0) + 1;
    });

    // Count by type
    const typeCounts: Record<string, number> = {};
    incidents.forEach((inc) => {
      typeCounts[inc.type] = (typeCounts[inc.type] || 0) + 1;
    });

    return { incidents, weatherAlerts, regionCounts, typeCounts };
  } catch {
    return { incidents: [], weatherAlerts: [], regionCounts: {}, typeCounts: {} };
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

export default async function SituationPage() {
  const { incidents, weatherAlerts, regionCounts, typeCounts } = await getSituationData();

  const totalActive = incidents.length;
  const criticalCount = incidents.filter((i) => i.severity === "CRITICAL").length;
  const highCount = incidents.filter((i) => i.severity === "HIGH").length;

  // Prepare incidents for map + client-side live refresh
  const mapIncidents = incidents.map((inc) => {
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
  }).filter(inc => inc.location.lat !== 0 && inc.location.lng !== 0);

  return (
    <>
      {/* Header */}
      <section className="bg-gradient-to-r from-accent to-primary py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Current Situation Overview</h1>
              <p className="text-white/80">
                Real-time snapshot of disaster incidents across Sierra Leone
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-white/80 bg-white/10 rounded-lg px-4 py-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
              </span>
              Last updated: {new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{totalActive}</div>
                <div className="text-sm text-foreground-muted">Active Incidents</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{criticalCount}</div>
                <div className="text-sm text-foreground-muted">Critical</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
                <svg className="h-6 w-6 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{highCount}</div>
                <div className="text-sm text-foreground-muted">High Severity</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-border p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center">
                <svg className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                </svg>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{weatherAlerts.length}</div>
                <div className="text-sm text-foreground-muted">Weather Alerts</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content - Incidents list */}
          <div className="lg:col-span-2 space-y-6">
            {/* Map */}
            <div className="bg-white rounded-xl border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <h2 className="font-semibold text-foreground">Incident Map</h2>
                <span className="text-sm text-foreground-muted">
                  {mapIncidents.length} incidents with location data
                </span>
              </div>
              <LiveIncidentMap
                initialIncidents={mapIncidents}
                height="400px"
                linkPrefix="/situation"
                pollIntervalMs={15_000}
              />
            </div>

            {/* Active Incidents */}
            <div className="bg-white rounded-xl border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <h2 className="font-semibold text-foreground">Active Incidents</h2>
                <span className="text-sm text-foreground-muted">{totalActive} total</span>
              </div>
              <div className="divide-y divide-border">
                {incidents.length === 0 ? (
                  <div className="p-8 text-center text-foreground-muted">
                    <p>No active incidents at this time.</p>
                  </div>
                ) : (
                  incidents.map((incident) => {
                    const loc = incident.location as { address?: string; region?: string } | null;
                    return (
                      <Link
                        key={incident.id}
                        href={`/situation/${incident.id}`}
                        className="block p-4 hover:bg-background-secondary transition-colors"
                      >
                        <div className="flex items-start gap-4">
                          <div className="text-2xl">{typeIcons[incident.type] || "⚠️"}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-medium text-foreground truncate">{incident.title}</h3>
                              <span className={`shrink-0 px-2 py-0.5 rounded text-xs font-medium border ${severityColors[incident.severity]}`}>
                                {incident.severity}
                              </span>
                            </div>
                            <p className="text-sm text-foreground-muted mt-1">
                              {loc?.address || "Location not specified"}
                            </p>
                            <div className="flex items-center gap-3 mt-2">
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[incident.status]}`}>
                                {incident.status.replace(/_/g, " ")}
                              </span>
                              <span className="text-xs text-foreground-muted">
                                {new Date(incident.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                              </span>
                              <svg className="h-4 w-4 text-foreground-muted ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                              </svg>
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Weather Alerts */}
            <div className="bg-white rounded-xl border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border bg-amber-50">
                <h2 className="font-semibold text-amber-800 flex items-center gap-2">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                  </svg>
                  Weather Alerts
                </h2>
              </div>
              <div className="divide-y divide-border">
                {weatherAlerts.length === 0 ? (
                  <div className="p-4 text-center text-foreground-muted text-sm">
                    No active weather alerts
                  </div>
                ) : (
                  weatherAlerts.map((alert) => (
                    <div key={alert.id} className="p-4">
                      <div className={`inline-block px-2 py-0.5 rounded text-xs font-medium mb-2 ${severityColors[alert.severity]}`}>
                        {alert.severity}
                      </div>
                      <h3 className="font-medium text-foreground text-sm">{alert.title}</h3>
                      <p className="text-xs text-foreground-muted mt-1 line-clamp-2">{alert.description}</p>
                      <p className="text-xs text-foreground-muted mt-2">
                        Valid until: {new Date(alert.validTo).toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* By Region */}
            <div className="bg-white rounded-xl border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border">
                <h2 className="font-semibold text-foreground">Incidents by Region</h2>
              </div>
              <div className="p-4 space-y-3">
                {Object.entries(regionCounts).length === 0 ? (
                  <p className="text-sm text-foreground-muted text-center">No data available</p>
                ) : (
                  Object.entries(regionCounts).map(([region, count]) => (
                    <div key={region} className="flex items-center justify-between">
                      <span className="text-sm text-foreground">{region}</span>
                      <span className="text-sm font-medium text-foreground bg-background-secondary px-2 py-0.5 rounded">
                        {count}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* By Type */}
            <div className="bg-white rounded-xl border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border">
                <h2 className="font-semibold text-foreground">Incidents by Type</h2>
              </div>
              <div className="p-4 space-y-3">
                {Object.entries(typeCounts).length === 0 ? (
                  <p className="text-sm text-foreground-muted text-center">No data available</p>
                ) : (
                  Object.entries(typeCounts).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between">
                      <span className="text-sm text-foreground flex items-center gap-2">
                        <span>{typeIcons[type] || "⚠️"}</span>
                        {type.replace(/_/g, " ")}
                      </span>
                      <span className="text-sm font-medium text-foreground bg-background-secondary px-2 py-0.5 rounded">
                        {count}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Report CTA */}
            <div className="bg-primary-light rounded-xl p-6 border border-primary/20">
              <h3 className="font-semibold text-primary mb-2">See an Emergency?</h3>
              <p className="text-sm text-foreground-muted mb-4">
                Help us respond faster by reporting incidents in your area.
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

        {/* Safety Tips */}
        <section className="mt-12 bg-background-secondary rounded-xl border border-border p-8">
          <h2 className="text-xl font-bold text-foreground mb-6 text-center">Safety Guidance</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg p-6 border border-border">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
                <span className="text-xl">🌊</span>
              </div>
              <h3 className="font-semibold text-foreground mb-2">During Floods</h3>
              <ul className="text-sm text-foreground-muted space-y-1">
                <li>• Move to higher ground immediately</li>
                <li>• Avoid walking through flood waters</li>
                <li>• Keep emergency supplies ready</li>
                <li>• Follow evacuation orders</li>
              </ul>
            </div>
            <div className="bg-white rounded-lg p-6 border border-border">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center mb-4">
                <span className="text-xl">🔥</span>
              </div>
              <h3 className="font-semibold text-foreground mb-2">During Fires</h3>
              <ul className="text-sm text-foreground-muted space-y-1">
                <li>• Call 018 (Fire Service) immediately</li>
                <li>• Evacuate the area calmly</li>
                <li>• Stay low to avoid smoke</li>
                <li>• Do not re-enter buildings</li>
              </ul>
            </div>
            <div className="bg-white rounded-lg p-6 border border-border">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center mb-4">
                <span className="text-xl">⛰️</span>
              </div>
              <h3 className="font-semibold text-foreground mb-2">During Landslides</h3>
              <ul className="text-sm text-foreground-muted space-y-1">
                <li>• Move away from the slide path</li>
                <li>• Avoid river valleys</li>
                <li>• Listen for unusual sounds</li>
                <li>• Be alert when driving</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Disclaimer */}
        <p className="text-xs text-foreground-muted text-center mt-8">
          Data displayed is for public information purposes. For detailed incident information, authorized personnel should access the dashboard.
          In life-threatening emergencies, always call 117.
        </p>
      </div>
    </>
  );
}
