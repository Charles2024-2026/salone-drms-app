import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";

export default async function ResponderDashboardPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; name?: string; role?: string } | undefined;
  requireRole({ role: user?.role, allowed: ["RESPONDER"] });

  const assignments = await prisma.incidentAssignment.findMany({
    where: { userId: user?.id || "" },
    include: { incident: { select: { id: true, title: true, severity: true, status: true, location: true } } },
    orderBy: { assignedAt: "desc" },
    take: 10,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Responder Dashboard</h1>
        <p className="text-foreground-muted">Your assignments and quick access to incident details.</p>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">My assignments</h2>
          <span className="text-sm text-foreground-muted">{assignments.length} shown</span>
        </div>
        <div className="divide-y divide-border">
          {assignments.length === 0 ? (
            <div className="p-8 text-center text-foreground-muted">No assignments yet.</div>
          ) : (
            assignments.map((a) => {
              const loc = a.incident.location as { address?: string; region?: string } | null;
              return (
                <Link key={a.id} href={`/dashboard/incidents/${a.incident.id}`} className="block p-4 hover:bg-background-secondary transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="font-medium text-foreground">{a.incident.title}</div>
                      <div className="text-xs text-foreground-muted mt-1">
                        {loc?.address || loc?.region || "Location not specified"} • {a.role.replace(/_/g, " ")}
                      </div>
                    </div>
                    <div className="text-xs text-foreground-muted">
                      {a.incident.severity} • {a.incident.status}
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}


