import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { requireRole } from "@/lib/rbac";

export default async function ViewerDashboardPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { role?: string } | undefined;
  requireRole({ role: user?.role, allowed: ["VIEWER"] });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Viewer Dashboard</h1>
        <p className="text-foreground-muted">Read-only situational awareness.</p>
      </div>

      <div className="bg-white rounded-xl border border-border p-6">
        <h2 className="font-semibold text-foreground mb-2">Incident situation</h2>
        <p className="text-sm text-foreground-muted mb-4">Browse incidents and alerts (read-only).</p>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/incidents" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors">
            View incidents
          </Link>
          <Link href="/dashboard/alerts" className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors">
            View alerts
          </Link>
        </div>
      </div>
    </div>
  );
}


