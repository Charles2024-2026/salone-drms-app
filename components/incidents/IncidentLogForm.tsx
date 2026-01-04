"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const incidentTypes = [
  { value: "FLOOD", label: "Flood" },
  { value: "LANDSLIDE", label: "Landslide" },
  { value: "FIRE", label: "Fire" },
  { value: "EARTHQUAKE", label: "Earthquake" },
  { value: "STORM", label: "Storm" },
  { value: "DROUGHT", label: "Drought" },
  { value: "EPIDEMIC", label: "Epidemic" },
  { value: "INDUSTRIAL_ACCIDENT", label: "Industrial Accident" },
  { value: "TRANSPORT_ACCIDENT", label: "Transport Accident" },
  { value: "OTHER", label: "Other" },
] as const;

const severities = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
] as const;

const regions = ["Western", "Northern", "Eastern", "Southern"];

interface IncidentLogFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function IncidentLogForm({ onSuccess, onCancel }: IncidentLogFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    type: "FLOOD",
    title: "",
    description: "",
    severity: "MEDIUM",
    region: "",
    address: "",
    lat: "",
    lng: "",
    affectedAreas: "",
    injured: "",
    deceased: "",
    missing: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Validation
    if (!form.title.trim() || !form.description.trim()) {
      setError("Title and description are required.");
      return;
    }

    if (!form.region) {
      setError("Region is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const location: { lat?: number; lng?: number; address?: string; region?: string } = {
        region: form.region,
        address: form.address.trim() || undefined,
      };

      if (form.lat.trim() && form.lng.trim()) {
        const lat = parseFloat(form.lat);
        const lng = parseFloat(form.lng);
        if (!isNaN(lat) && !isNaN(lng)) {
          location.lat = lat;
          location.lng = lng;
        }
      }

      const affectedAreas = form.affectedAreas
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const casualties: { injured?: number; deceased?: number; missing?: number } | undefined =
        form.injured.trim() || form.deceased.trim() || form.missing.trim()
          ? {
              injured: form.injured.trim() ? parseInt(form.injured) || 0 : undefined,
              deceased: form.deceased.trim() ? parseInt(form.deceased) || 0 : undefined,
              missing: form.missing.trim() ? parseInt(form.missing) || 0 : undefined,
            }
          : undefined;

      const res = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.type,
          title: form.title.trim(),
          description: form.description.trim(),
          severity: form.severity,
          location,
          affectedAreas: affectedAreas.length > 0 ? affectedAreas : undefined,
          casualties,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to log incident.");
        setIsSubmitting(false);
        return;
      }

      // Success
      router.refresh();
      onSuccess();
    } catch (err) {
      setError("An unexpected error occurred.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error && (
        <div className="bg-danger-light border border-danger/30 rounded-lg p-3">
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      {/* Incident Type */}
      <div>
        <label htmlFor="type" className="block text-sm font-medium text-foreground mb-2">
          Incident Type *
        </label>
        <select
          id="type"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          required
        >
          {incidentTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-foreground mb-2">
          Title *
        </label>
        <input
          id="title"
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          placeholder="Brief incident title"
          required
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-foreground mb-2">
          Description *
        </label>
        <textarea
          id="description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={5}
          className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
          placeholder="Provide detailed information about the incident"
          required
        />
      </div>

      {/* Severity */}
      <div>
        <label htmlFor="severity" className="block text-sm font-medium text-foreground mb-2">
          Severity *
        </label>
        <select
          id="severity"
          value={form.severity}
          onChange={(e) => setForm({ ...form, severity: e.target.value })}
          className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          required
        >
          {severities.map((severity) => (
            <option key={severity.value} value={severity.value}>
              {severity.label}
            </option>
          ))}
        </select>
      </div>

      {/* Location */}
      <div className="bg-background-secondary border border-border rounded-xl p-4 space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Location</h3>

        <div>
          <label htmlFor="region" className="block text-sm font-medium text-foreground mb-2">
            Region *
          </label>
          <select
            id="region"
            value={form.region}
            onChange={(e) => setForm({ ...form, region: e.target.value })}
            className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            required
          >
            <option value="">Select region</option>
            {regions.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="address" className="block text-sm font-medium text-foreground mb-2">
            Address (Optional)
          </label>
          <input
            id="address"
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            placeholder="Street address or landmark"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="lat" className="block text-sm font-medium text-foreground mb-2">
              Latitude (Optional)
            </label>
            <input
              id="lat"
              type="number"
              step="any"
              value={form.lat}
              onChange={(e) => setForm({ ...form, lat: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="8.4606"
            />
          </div>
          <div>
            <label htmlFor="lng" className="block text-sm font-medium text-foreground mb-2">
              Longitude (Optional)
            </label>
            <input
              id="lng"
              type="number"
              step="any"
              value={form.lng}
              onChange={(e) => setForm({ ...form, lng: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="-13.2317"
            />
          </div>
        </div>
      </div>

      {/* Affected Areas */}
      <div>
        <label htmlFor="affectedAreas" className="block text-sm font-medium text-foreground mb-2">
          Affected Areas (Optional)
        </label>
        <input
          id="affectedAreas"
          type="text"
          value={form.affectedAreas}
          onChange={(e) => setForm({ ...form, affectedAreas: e.target.value })}
          className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
          placeholder="Comma-separated list of affected areas"
        />
        <p className="text-xs text-foreground-muted mt-1">e.g., Downtown, Market Street, Residential Area</p>
      </div>

      {/* Casualties */}
      <div className="bg-background-secondary border border-border rounded-xl p-4 space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Casualties (Optional)</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label htmlFor="injured" className="block text-sm font-medium text-foreground mb-2">
              Injured
            </label>
            <input
              id="injured"
              type="number"
              min="0"
              value={form.injured}
              onChange={(e) => setForm({ ...form, injured: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="0"
            />
          </div>
          <div>
            <label htmlFor="deceased" className="block text-sm font-medium text-foreground mb-2">
              Deceased
            </label>
            <input
              id="deceased"
              type="number"
              min="0"
              value={form.deceased}
              onChange={(e) => setForm({ ...form, deceased: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="0"
            />
          </div>
          <div>
            <label htmlFor="missing" className="block text-sm font-medium text-foreground mb-2">
              Missing
            </label>
            <input
              id="missing"
              type="number"
              min="0"
              value={form.missing}
              onChange={(e) => setForm({ ...form, missing: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              placeholder="0"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-border">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center rounded-lg border border-border px-6 py-2.5 text-sm font-medium text-foreground hover:bg-background-secondary transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Logging Incident..." : "Log Incident"}
        </button>
      </div>
    </form>
  );
}

