import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import ChangePasswordForm from "@/components/auth/ChangePasswordForm";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const user = session.user as { id?: string; name?: string; email?: string; role?: string };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-foreground-muted">Manage your account settings</p>
      </div>

      <div className="bg-white rounded-xl border border-border p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Account Information</h2>
        <dl className="space-y-3">
          <div>
            <dt className="text-sm text-foreground-muted">Name</dt>
            <dd className="mt-1 text-sm font-medium text-foreground">{user.name || "Not provided"}</dd>
          </div>
          <div>
            <dt className="text-sm text-foreground-muted">Email</dt>
            <dd className="mt-1 text-sm font-medium text-foreground">{user.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-foreground-muted">Role</dt>
            <dd className="mt-1 text-sm font-medium text-foreground">{user.role}</dd>
          </div>
        </dl>
      </div>

      <div className="bg-white rounded-xl border border-border p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Change Password</h2>
        <ChangePasswordForm />
      </div>
    </div>
  );
}

