import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function NotificationsPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string } | undefined;

  if (!user?.id) {
    return null;
  }

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
        <p className="text-foreground-muted text-sm">
          System notifications and alerts delivered to your account.
        </p>
        {unreadCount > 0 && (
          <p className="mt-1 text-xs text-amber-600">{unreadCount} unread</p>
        )}
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Recent notifications</h2>
          <span className="text-sm text-foreground-muted">{notifications.length} shown</span>
        </div>
        <div className="divide-y divide-border">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-foreground-muted text-sm">
              You have no notifications.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`px-6 py-4 text-sm ${
                  n.isRead ? "bg-white" : "bg-background-secondary"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{n.title}</p>
                    <p className="text-sm text-foreground-muted mt-1 whitespace-pre-line">
                      {n.message}
                    </p>
                    <p className="text-xs text-foreground-muted mt-2">
                      {new Date(n.createdAt).toLocaleString("en-GB")}
                    </p>
                  </div>
                  <div className="shrink-0 text-xs text-foreground-muted">
                    {n.actionUrl && (
                      <a
                        href={n.actionUrl}
                        className="inline-flex text-primary hover:underline"
                      >
                        View
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}


