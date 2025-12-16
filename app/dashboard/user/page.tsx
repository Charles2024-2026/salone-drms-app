import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { requireRole } from "@/lib/rbac";

export default async function UserDashboardPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { name?: string; role?: string } | undefined;
  requireRole({ role: user?.role, allowed: ["USER"] });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">User Dashboard</h1>
        <p className="text-foreground-muted">Quick links and alerts relevant to you.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-2">Public situation map</h2>
          <p className="text-sm text-foreground-muted mb-4">View the current incident situation across Sierra Leone.</p>
          <Link href="/situation" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors">
            Open situation
          </Link>
        </div>
        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-2">Report an incident</h2>
          <p className="text-sm text-foreground-muted mb-4">Submit a report with a pinned location to help responders.</p>
          <Link href="/report" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-background-secondary transition-colors">
            Report now
          </Link>
        </div>
      </div>
    </div>
  );
}


