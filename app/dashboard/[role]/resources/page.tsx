import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const validRoles = ["superadmin", "admin", "coordinator", "responder", "user", "viewer"];

const statusColors: Record<string, string> = {
  AVAILABLE: "bg-green-100 text-green-800",
  DEPLOYED: "bg-blue-100 text-blue-800",
  MAINTENANCE: "bg-yellow-100 text-yellow-800",
  UNAVAILABLE: "bg-gray-100 text-gray-800",
};

export default async function RoleResourcesPage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;

  if (!validRoles.includes(role)) {
    notFound();
  }

  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const userRole = (session.user as { role?: string })?.role?.toLowerCase().replace("_", "");
  if (userRole !== role) {
    redirect(`/dashboard/${userRole}/resources`);
  }

  const resources = await prisma.resource.findMany({
    orderBy: { updatedAt: "desc" },
    include: { agency: { select: { name: true } } },
    take: 200,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Resources</h1>
        <p className="text-foreground-muted">Track available and deployed response assets.</p>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">All Resources</h2>
          <span className="text-sm text-foreground-muted">{resources.length} total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Resource
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Agency
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {resources.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-foreground-muted">
                    No resources found
                  </td>
                </tr>
              ) : (
                resources.map((r) => {
                  const loc = r.location as { address?: string; region?: string } | null;
                  return (
                    <tr key={r.id} className="hover:bg-background-secondary transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-foreground">{r.name}</div>
                        {r.description ? (
                          <div className="text-xs text-foreground-muted line-clamp-1">{r.description}</div>
                        ) : null}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-foreground">{r.type.replace(/_/g, " ")}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-foreground">{r.agency?.name || "—"}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-foreground">{loc?.address || loc?.region || "—"}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[r.status] || "bg-gray-100 text-gray-800"}`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-foreground-muted">
                          {new Date(r.updatedAt).toLocaleString("en-GB")}
                        </div>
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

