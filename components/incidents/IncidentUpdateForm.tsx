"use client";

import { useState } from "react";

interface IncidentUpdateFormProps {
  incidentId: string;
  currentStatus: string;
  onSuccess: () => void;
  onCancel: () => void;
}

const statusOptions = [
  { value: "REPORTED", label: "Reported" },
  { value: "VERIFYING", label: "Verifying" },
  { value: "ACTIVE", label: "Active" },
  { value: "CONTAINED", label: "Contained" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
];

export default function IncidentUpdateForm({ incidentId, currentStatus, onSuccess, onCancel }: IncidentUpdateFormProps) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: currentStatus,
    changeStatus: false,
    mediaUrls: [] as string[],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.title.trim() || !form.description.trim()) {
      setError("Title and description are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/incidents/${incidentId}/updates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          status: form.changeStatus && form.status !== currentStatus ? form.status : null,
          mediaUrls: form.mediaUrls,
        }),
      });

      const json = (await res.json().catch(() => null)) as any;
      if (!res.ok) {
        setError(json?.error || "Failed to create update.");
        setIsSubmitting(false);
        return;
      }

      setForm({ title: "", description: "", status: currentStatus, changeStatus: false, mediaUrls: [] });
      onSuccess();
    } catch {
      setError("Failed to create update.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-danger-light border border-danger/30 rounded-lg p-3">
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Update Title *</label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded-lg border border-border bg-white px-4 py-2 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          placeholder="e.g., On-site assessment complete"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Description *</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          className="w-full rounded-lg border border-border bg-white px-4 py-2 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
          placeholder="Provide details about the current situation, actions taken, resources needed, etc."
          required
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="changeStatus"
          checked={form.changeStatus}
          onChange={(e) => setForm({ ...form, changeStatus: e.target.checked })}
          className="h-4 w-4 accent-primary"
        />
        <label htmlFor="changeStatus" className="text-sm text-foreground cursor-pointer">
          Update incident status
        </label>
      </div>

      {form.changeStatus && (
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">New Status</label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full rounded-lg border border-border bg-white px-4 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-foreground-muted mt-1">
            Note: Status changes require appropriate permissions (COORDINATOR/ADMIN/SUPER_ADMIN)
          </p>
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background-secondary transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Submitting..." : "Submit Update"}
        </button>
      </div>
    </form>
  );
}

