import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import WeatherSyncButton from "@/components/ui/WeatherSyncButton";
import AlertComposerSheet from "@/components/dashboard/AlertComposerSheet";

const validRoles = ["superadmin", "admin", "coordinator", "responder", "user", "viewer"];

const priorityColors: Record<string, string> = {
  LOW: "bg-green-100 text-green-800 border-green-200",
  MEDIUM: "bg-yellow-100 text-yellow-800 border-yellow-200",
  HIGH: "bg-orange-100 text-orange-800 border-orange-200",
  URGENT: "bg-red-100 text-red-800 border-red-200",
};

const typeLabels: Record<string, string> = {
  INCIDENT_ALERT: "Incident Alert",
  RESOURCE_REQUEST: "Resource Request",
  WEATHER_WARNING: "Weather Warning",
  EVACUATION: "Evacuation",
  STATUS_UPDATE: "Status Update",
  ALL_CLEAR: "All Clear",
  TEST: "Test",
};

export default async function RoleAlertsPage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;

  if (!validRoles.includes(role)) {
    notFound();
  }

  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const userRole = (session.user as { role?: string })?.role?.toLowerCase().replace("_", "");
  if (userRole !== role) {
    redirect(`/dashboard/${userRole}/alerts`);
  }

  const basePath = `/dashboard/${role}`;
  const canSend = (session.user as { role?: string })?.role
    ? ["SUPER_ADMIN", "ADMIN", "COORDINATOR"].includes((session.user as { role?: string }).role!)
    : false;

  const [alerts, weatherAlerts] = await Promise.all([
    prisma.alert.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { sender: { select: { name: true } }, incident: { select: { id: true, title: true } } },
    }),
    prisma.weatherAlert.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Alerts</h1>
          <p className="text-foreground-muted">Broadcast critical information via in-app, SMS, and email.</p>
        </div>
        {canSend && <AlertComposerSheetTrigger />}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-border overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold text-foreground">Recent Alerts</h2>
            <span className="text-sm text-foreground-muted">{alerts.length} shown</span>
          </div>
          <div className="divide-y divide-border">
            {alerts.length === 0 ? (
              <div className="p-8 text-center text-foreground-muted">No alerts yet.</div>
            ) : (
              alerts.map((a) => (
                <div key={a.id} className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium border ${
                            priorityColors[a.priority] || "bg-gray-100 text-gray-800 border-gray-200"
                          }`}
                        >
                          {a.priority}
                        </span>
                        <span className="text-xs text-foreground-muted">{typeLabels[a.type] || a.type}</span>
                      </div>
                      <h3 className="font-semibold text-foreground">{a.title}</h3>
                      <p className="text-sm text-foreground-muted mt-1 whitespace-pre-line">{a.message}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-foreground-muted">
                        <span>By {a.sender.name || "Unknown"}</span>
                        <span>•</span>
                        <span>{new Date(a.createdAt).toLocaleString("en-GB")}</span>
                        {a.incident && (
                          <>
                            <span>•</span>
                            <Link
                              href={`${basePath}/incidents/${a.incident.id}`}
                              className="text-primary font-medium hover:underline"
                            >
                              Incident: {a.incident.title}
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 text-right text-xs text-foreground-muted">
                      <div className="flex flex-col gap-1">
                        <span className={a.inAppSent ? "text-green-700" : "text-gray-500"}>
                          In-app: {a.inAppSent ? "Sent" : "Off"}
                        </span>
                        <span className={a.smsSent ? "text-green-700" : "text-gray-500"}>
                          SMS: {a.smsSent ? "Sent" : "Not sent"}
                        </span>
                        <span className={a.emailSent ? "text-green-700" : "text-gray-500"}>
                          Email: {a.emailSent ? "Sent" : "Not sent"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-border overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-amber-50">
              <h2 className="font-semibold text-amber-800 flex items-center gap-2">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
                  />
                </svg>
                Active Weather Alerts
              </h2>
            </div>
            <div className="divide-y divide-border">
              {weatherAlerts.length === 0 ? (
                <div className="p-4 text-center text-foreground-muted text-sm">No active weather alerts.</div>
              ) : (
                weatherAlerts.map((wa) => (
                  <div key={wa.id} className="p-4">
                    <div
                      className={`inline-block px-2 py-0.5 rounded text-xs font-medium mb-2 ${
                        priorityColors[wa.severity] || "bg-gray-100 text-gray-800 border border-gray-200"
                      }`}
                    >
                      {wa.severity}
                    </div>
                    <h3 className="font-medium text-foreground text-sm">{wa.title}</h3>
                    <p className="text-xs text-foreground-muted mt-1 line-clamp-3">{wa.description}</p>
                    <p className="text-xs text-foreground-muted mt-2">
                      Valid until: {new Date(wa.validTo).toLocaleString("en-GB")}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="font-semibold text-foreground mb-2">Provider setup</h2>
            <p className="text-sm text-foreground-muted">
              In-app notifications work immediately. For Email/SMS delivery, configure{" "}
              <span className="font-mono">RESEND_API_KEY</span> and/or <span className="font-mono">TWILIO_*</span> env
              vars.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="font-semibold text-foreground mb-3">Weather sync</h2>
            <p className="text-sm text-foreground-muted mb-4">
              Pulls a 48-hour forecast and generates threshold-based weather alerts (no API key required).
            </p>
            <WeatherSyncButton />
          </div>
        </div>
      </div>
    </div>
  );
}

function AlertComposerSheetTrigger() {
  "use client";
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Send Alert
      </button>
      <AlertComposerSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

