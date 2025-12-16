"use client";

import { useMemo, useState } from "react";

type Agency = { id: string; name: string };
type User = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  phone: string | null;
  agencyId: string | null;
  isActive: boolean;
  createdAt: string | Date;
};

const roles = ["SUPER_ADMIN", "ADMIN", "COORDINATOR", "RESPONDER", "USER", "VIEWER"] as const;

export default function UserManagementClient(props: { users: User[]; agencies: Agency[] }) {
  const [users, setUsers] = useState<User[]>(props.users);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    email: "",
    name: "",
    role: "USER",
    phone: "",
    agencyId: "",
    password: "",
    isActive: true,
  });

  const agenciesById = useMemo(() => new Map(props.agencies.map((a) => [a.id, a])), [props.agencies]);

  async function refresh() {
    const res = await fetch("/api/admin/users");
    const json = (await res.json()) as any;
    if (res.ok && Array.isArray(json.users)) setUsers(json.users);
  }

  async function createUser() {
    setError(null);
    setGeneratedPassword(null);
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          name: form.name,
          role: form.role,
          phone: form.phone || undefined,
          agencyId: form.agencyId || null,
          password: form.password || undefined,
          isActive: form.isActive,
        }),
      });
      const json = (await res.json()) as any;
      if (!res.ok) {
        setError(json?.error || "Failed to create user");
        return;
      }
      if (json.generatedPassword) setGeneratedPassword(json.generatedPassword);
      setForm({ email: "", name: "", role: "USER", phone: "", agencyId: "", password: "", isActive: true });
      await refresh();
    } catch {
      setError("Failed to create user");
    } finally {
      setIsSaving(false);
    }
  }

  async function updateUser(id: string, patch: Partial<User> & { password?: string }) {
    setError(null);
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const json = (await res.json()) as any;
      if (!res.ok) {
        setError(json?.error || "Failed to update user");
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...json.user } : u)));
    } catch {
      setError("Failed to update user");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto w-full">
      {error ? (
        <div className="bg-danger-light border border-danger/30 rounded-xl p-4">
          <p className="text-sm text-danger">{error}</p>
        </div>
      ) : null}

      {generatedPassword ? (
        <div className="bg-warning-light border border-warning/30 rounded-xl p-4">
          <p className="text-sm text-foreground">
            Generated temporary password: <span className="font-mono font-semibold">{generatedPassword}</span>
          </p>
          <p className="text-xs text-foreground-muted mt-1">Copy it now; it won’t be shown again.</p>
        </div>
      ) : null}

      <div className="bg-white rounded-xl border border-border p-6 max-w-2xl mx-auto w-full">
        <h2 className="font-semibold text-foreground mb-4">Create user</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Email *</label>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="name@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="Full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Role *</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Agency</label>
            <select
              value={form.agencyId}
              onChange={(e) => setForm({ ...form, agencyId: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            >
              <option value="">—</option>
              {props.agencies.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="+232 XX XXX XXXX"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Password (optional)</label>
            <input
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="Leave blank to auto-generate"
            />
          </div>
        </div>

        <div className="flex items-center justify-between mt-4">
          <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 accent-primary"
            />
            Active
          </label>
          <button
            type="button"
            disabled={isSaving}
            onClick={createUser}
            className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {isSaving ? "Saving…" : "Create user"}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Users</h2>
          <span className="text-sm text-foreground-muted">{users.length} total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background-secondary">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">Agency</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-background-secondary transition-colors">
                  <td className="px-6 py-4 text-sm text-foreground">{u.email}</td>
                  <td className="px-6 py-4 text-sm text-foreground">{u.name || "—"}</td>
                  <td className="px-6 py-4">
                    <select
                      value={u.role}
                      disabled={isSaving}
                      onChange={(e) => updateUser(u.id, { role: e.target.value })}
                      className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    >
                      {roles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={u.agencyId || ""}
                      disabled={isSaving}
                      onChange={(e) => updateUser(u.id, { agencyId: e.target.value || null } as any)}
                      className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    >
                      <option value="">—</option>
                      {props.agencies.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                    <div className="text-xs text-foreground-muted mt-1">{u.agencyId ? agenciesById.get(u.agencyId)?.name : ""}</div>
                  </td>
                  <td className="px-6 py-4">
                    <label className="inline-flex items-center gap-2 text-sm text-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={u.isActive}
                        disabled={isSaving}
                        onChange={(e) => updateUser(u.id, { isActive: e.target.checked })}
                        className="h-4 w-4 accent-primary"
                      />
                      {u.isActive ? "Yes" : "No"}
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


