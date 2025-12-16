"use client";

import { useMemo, useState } from "react";

const alertTypes = [
  { value: "INCIDENT_ALERT", label: "Incident Alert" },
  { value: "RESOURCE_REQUEST", label: "Resource Request" },
  { value: "WEATHER_WARNING", label: "Weather Warning" },
  { value: "EVACUATION", label: "Evacuation" },
  { value: "STATUS_UPDATE", label: "Status Update" },
  { value: "ALL_CLEAR", label: "All Clear" },
  { value: "TEST", label: "Test" },
] as const;

const priorities = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
] as const;

type AudienceMode = "ALL" | "BY_ROLE" | "BY_REGION";

interface AlertComposerSheetProps {
  open: boolean;
  onClose: () => void;
}

export default function AlertComposerSheet({ open, onClose }: AlertComposerSheetProps) {
  const [form, setForm] = useState({
    type: "INCIDENT_ALERT",
    priority: "HIGH",
    title: "",
    message: "",
    incidentId: "",
    inApp: true,
    sms: false,
    email: false,
    audienceMode: "ALL" as AudienceMode,
    rolesCsv: "",
    regionsCsv: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const parsedAudience = useMemo(() => {
    if (form.audienceMode === "ALL") return {};

    if (form.audienceMode === "BY_ROLE") {
      const roles = form.rolesCsv
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      return { roles: roles.length ? roles : undefined };
    }

    const regions = form.regionsCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return { regions: regions.length ? regions : undefined };
  }, [form.audienceMode, form.rolesCsv, form.regionsCsv]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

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

      const json = (await res.json().catch(() => null)) as any;
      if (!res.ok) {
        setError(json?.error || "Failed to send alert.");
        return;
      }

      setSuccessMsg(
        `Alert sent to ${json?.recipientCount ?? 0} recipients.`
      );
      setForm((f) => ({ ...f, title: "", message: "" }));
    } catch {
      setError("Failed to send alert.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="flex-1 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet */}
      <div className="w-full max-w-[80%] md:max-w-[70%] lg:max-w-[60%] bg-white h-full shadow-2xl border-l border-border animate-[slideInRight_0.25s_ease-out] overflow-y-auto">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Send Alert / Notification</h2>
            <p className="text-xs text-foreground-muted">
              Broadcast via in-app, SMS, and email. Choose who should receive it.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-sm text-foreground-muted hover:text-foreground px-2 py-1 rounded-lg hover:bg-background-secondary"
          >
            Close
          </button>
        </div>

        <form onSubmit={onSubmit} className="px-6 py-4 space-y-6">
          {error && (
            <div className="bg-danger-light border border-danger/30 rounded-xl p-3 text-sm text-danger">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="bg-success-light border border-success/30 rounded-xl p-3 text-sm text-success">
              {successMsg}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                {alertTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                {priorities.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="e.g., Evacuation advisory for low-lying areas"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">Message</label>
            <textarea
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              rows={5}
              className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
              placeholder="Write the alert message. Keep SMS length in mind if SMS is enabled."
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Incident ID (optional)</label>
              <input
                value={form.incidentId}
                onChange={(e) => setForm({ ...form, incidentId: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="Paste an incident id to link this alert"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Who should receive this?</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, audienceMode: "ALL" }))}
                  className={`flex-1 px-3 py-2 text-xs rounded-lg border ${
                    form.audienceMode === "ALL"
                      ? "bg-primary text-white border-primary"
                      : "border-border text-foreground hover:bg-background-secondary"
                  }`}
                >
                  All active users
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, audienceMode: "BY_ROLE" }))}
                  className={`flex-1 px-3 py-2 text-xs rounded-lg border ${
                    form.audienceMode === "BY_ROLE"
                      ? "bg-primary text-white border-primary"
                      : "border-border text-foreground hover:bg-background-secondary"
                  }`}
                >
                  By role
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, audienceMode: "BY_REGION" }))}
                  className={`flex-1 px-3 py-2 text-xs rounded-lg border ${
                    form.audienceMode === "BY_REGION"
                      ? "bg-primary text-white border-primary"
                      : "border-border text-foreground hover:bg-background-secondary"
                  }`}
                >
                  By region
                </button>
              </div>

              {form.audienceMode === "BY_ROLE" && (
                <div className="mt-2">
                  <label className="block text-[11px] font-medium text-foreground mb-1">
                    Roles (comma separated)
                  </label>
                  <input
                    value={form.rolesCsv}
                    onChange={(e) => setForm({ ...form, rolesCsv: e.target.value })}
                    className="w-full rounded-lg border border-border bg-white px-3 py-2 text-xs text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    placeholder="e.g., SUPER_ADMIN,ADMIN,COORDINATOR"
                  />
                </div>
              )}

              {form.audienceMode === "BY_REGION" && (
                <div className="mt-2">
                  <label className="block text-[11px] font-medium text-foreground mb-1">
                    Regions (comma separated)
                  </label>
                  <input
                    value={form.regionsCsv}
                    onChange={(e) => setForm({ ...form, regionsCsv: e.target.value })}
                    className="w-full rounded-lg border border-border bg-white px-3 py-2 text-xs text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    placeholder="e.g., Western,Northern"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="bg-background-secondary border border-border rounded-xl p-4">
            <h3 className="text-xs font-semibold text-foreground mb-3">Channels</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <label className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 cursor-pointer bg-white">
                <input
                  type="checkbox"
                  checked={form.inApp}
                  onChange={(e) => setForm({ ...form, inApp: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
                <span className="text-xs text-foreground">In-app</span>
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 cursor-pointer bg-white">
                <input
                  type="checkbox"
                  checked={form.sms}
                  onChange={(e) => setForm({ ...form, sms: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
                <span className="text-xs text-foreground">SMS</span>
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 cursor-pointer bg-white">
                <input
                  type="checkbox"
                  checked={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
                <span className="text-xs text-foreground">Email</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 pb-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-background-secondary transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-2 text-xs font-semibold text-white hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Sending…" : "Send alert"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


