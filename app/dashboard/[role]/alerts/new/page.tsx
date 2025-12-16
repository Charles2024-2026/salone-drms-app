"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const alertTypes = [
  { value: "INCIDENT_ALERT", label: "Incident Alert" },
  { value: "RESOURCE_REQUEST", label: "Resource Request" },
  { value: "WEATHER_WARNING", label: "Weather Warning" },
  { value: "EVACUATION", label: "Evacuation" },
  { value: "STATUS_UPDATE", label: "Status Update" },
  { value: "ALL_CLEAR", label: "All Clear" },
  { value: "TEST", label: "Test" },
];

const priorities = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

export default function RoleNewAlertPage() {
  const params = useParams();
  const role = params.role as string;
  const basePath = `/dashboard/${role}`;

  const [form, setForm] = useState({
    type: "INCIDENT_ALERT",
    priority: "HIGH",
    title: "",
    message: "",
    incidentId: "",
    inApp: true,
    sms: false,
    email: false,
    rolesCsv: "",
    regionsCsv: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<null | { alertId: string; recipientCount: number; errors?: string[] }>(null);

  const parsedAudience = useMemo(() => {
    const roles = form.rolesCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const regions = form.regionsCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return { roles: roles.length ? roles : undefined, regions: regions.length ? regions : undefined };
  }, [form.rolesCsv, form.regionsCsv]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.title.trim() || !form.message.trim()) {
      setError("Title and message are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.type,
          priority: form.priority,
          title: form.title,
          message: form.message,
          incidentId: form.incidentId.trim() ? form.incidentId.trim() : null,
          channels: { inApp: form.inApp, sms: form.sms, email: form.email },
          audience: parsedAudience,
        }),
      });

      const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
      if (!res.ok) {
        setError((json?.error as string) || "Failed to send alert.");
        return;
      }

      setSuccess({
        alertId: json?.alertId as string,
        recipientCount: json?.recipientCount as number,
        errors: json?.errors as string[] | undefined,
      });
      setForm((f) => ({ ...f, title: "", message: "" }));
    } catch {
      setError("Failed to send alert.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`${basePath}/alerts`}
          className="inline-flex items-center gap-2 text-foreground-muted hover:text-foreground"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Alerts
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Send Alert</h1>
        <p className="text-foreground-muted">Broadcast critical information via in-app, SMS, and email.</p>
      </div>

      {error && (
        <div className="bg-danger-light border border-danger/30 rounded-xl p-4 mb-6">
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-success-light border border-success/30 rounded-xl p-4 mb-6">
          <p className="text-sm text-success">
            Alert sent. Recipients: {success.recipientCount}. Alert ID:{" "}
            <span className="font-mono">{success.alertId}</span>
          </p>
          {success.errors?.length ? (
            <ul className="mt-2 text-xs text-foreground-muted list-disc ml-5">
              {success.errors.map((e, idx) => (
                <li key={idx}>{e}</li>
              ))}
            </ul>
          ) : null}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-border p-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                {alertTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                {priorities.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-foreground mb-2">Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="e.g., Evacuation advisory for low-lying areas"
            />
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-foreground mb-2">Message</label>
            <textarea
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              rows={5}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
              placeholder="Write the alert message. Keep SMS length in mind if SMS is enabled."
            />
          </div>

          <div className="mt-4 grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Incident ID (optional)</label>
              <input
                value={form.incidentId}
                onChange={(e) => setForm({ ...form, incidentId: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="Paste an incident id to link this alert"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Audience roles (optional)</label>
              <input
                value={form.rolesCsv}
                onChange={(e) => setForm({ ...form, rolesCsv: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g., COORDINATOR,RESPONDER"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-foreground mb-2">Audience regions (optional)</label>
            <input
              value={form.regionsCsv}
              onChange={(e) => setForm({ ...form, regionsCsv: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="Matches Agency.region. e.g., Western,Northern"
            />
            <p className="text-xs text-foreground-muted mt-2">
              Leave audience blank to send to all active users. You can combine role + region filters.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-border p-6">
          <h2 className="font-semibold text-foreground mb-3">Channels</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <label className="flex items-center gap-2 rounded-lg border border-border px-4 py-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.inApp}
                onChange={(e) => setForm({ ...form, inApp: e.target.checked })}
                className="h-4 w-4 accent-primary"
              />
              <span className="text-sm text-foreground">In-app</span>
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-border px-4 py-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.sms}
                onChange={(e) => setForm({ ...form, sms: e.target.checked })}
                className="h-4 w-4 accent-primary"
              />
              <span className="text-sm text-foreground">SMS (Twilio)</span>
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-border px-4 py-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.checked })}
                className="h-4 w-4 accent-primary"
              />
              <span className="text-sm text-foreground">Email (Resend)</span>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link
            href={`${basePath}/alerts`}
            className="inline-flex items-center justify-center rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground hover:bg-background-secondary transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-3 text-sm font-semibold text-white hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Sending…" : "Send Alert"}
          </button>
        </div>
      </form>
    </div>
  );
}

