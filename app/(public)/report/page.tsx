"use client";

import { useState } from "react";
import Link from "next/link";
import LocationPickerMap from "@/components/ui/LocationPickerMap";

const incidentTypes = [
  { value: "FLOOD", label: "Flood", icon: "🌊" },
  { value: "LANDSLIDE", label: "Landslide", icon: "⛰️" },
  { value: "FIRE", label: "Fire", icon: "🔥" },
  { value: "STORM", label: "Storm", icon: "🌪️" },
  { value: "EARTHQUAKE", label: "Earthquake", icon: "📳" },
  { value: "DROUGHT", label: "Drought", icon: "☀️" },
  { value: "EPIDEMIC", label: "Disease Outbreak", icon: "🏥" },
  { value: "INDUSTRIAL_ACCIDENT", label: "Industrial Accident", icon: "🏭" },
  { value: "TRANSPORT_ACCIDENT", label: "Transport Accident", icon: "🚗" },
  { value: "OTHER", label: "Other Emergency", icon: "⚠️" },
];

const regions = ["Western Area Urban", "Western Area Rural", "Northern", "Southern", "Eastern"];

const severityLevels = [
  { value: "LOW", label: "Low", description: "Minor incident, limited impact", color: "border-green-300 bg-green-50" },
  { value: "MEDIUM", label: "Medium", description: "Moderate impact, some damage", color: "border-yellow-300 bg-yellow-50" },
  { value: "HIGH", label: "High", description: "Significant impact, serious damage", color: "border-orange-300 bg-orange-50" },
  { value: "CRITICAL", label: "Critical", description: "Life-threatening, major damage", color: "border-red-300 bg-red-50" },
];

export default function ReportPage() {
  const [formData, setFormData] = useState({
    reporterName: "",
    reporterEmail: "",
    reporterPhone: "",
    incidentType: "",
    severity: "",
    region: "",
    location: "",
    coords: {
      lat: null as number | null,
      lng: null as number | null,
      radiusKm: null as number | null,
    },
    title: "",
    description: "",
    casualties: {
      injured: "",
      deceased: "",
      missing: "",
    },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!formData.incidentType || !formData.region || !formData.title || !formData.description || !formData.severity) {
      setError("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/public/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to submit report");
      }

      setSubmitted(true);
    } catch {
      setError("Failed to submit report. Please try again or call 117 for emergencies.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center py-12">
        <div className="mx-auto max-w-lg px-4 text-center">
          <div className="w-20 h-20 bg-success-light rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="h-10 w-10 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-4">Report Submitted Successfully</h1>
          <p className="text-foreground-muted mb-6">
            Thank you for your report. Our team has been notified and will assess the situation promptly.
            If this is a life-threatening emergency, please also call <strong>117</strong>.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/situation"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
            >
              View Current Situation
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground hover:bg-background-secondary transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <section className="bg-gradient-to-r from-danger to-red-700 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Report an Incident</h1>
              <p className="text-white/80">
                Help us respond quickly by providing accurate information
              </p>
            </div>
            <a
              href="tel:117"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-danger hover:bg-gray-50 transition-colors"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
              </svg>
              Emergency? Call 117
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
        {/* Alert */}
        <div className="bg-warning-light border border-warning/30 rounded-xl p-4 mb-8 flex items-start gap-3">
          <svg className="h-5 w-5 text-warning shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p className="font-medium text-warning">For life-threatening emergencies</p>
            <p className="text-sm text-foreground-muted mt-1">
              Please call <strong>117</strong> (Emergency), <strong>999</strong> (Police), or <strong>018</strong> (Fire) immediately.
              This form is for reporting incidents that need coordination and response.
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-danger-light border border-danger/30 rounded-xl p-4 mb-6 flex items-center gap-3">
            <svg className="h-5 w-5 text-danger shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-danger">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Incident Type */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              What type of incident are you reporting? <span className="text-danger">*</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {incidentTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, incidentType: type.value })}
                  className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all ${
                    formData.incidentType === type.value
                      ? "border-primary bg-primary-light"
                      : "border-border hover:border-primary/30 hover:bg-background-secondary"
                  }`}
                >
                  <span className="text-2xl mb-2">{type.icon}</span>
                  <span className="text-sm font-medium text-foreground text-center">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Severity */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              How severe is the situation? <span className="text-danger">*</span>
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {severityLevels.map((level) => (
                <button
                  key={level.value}
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      severity: level.value,
                      coords: {
                        ...formData.coords,
                        radiusKm:
                          level.value === "CRITICAL" ? 8 : level.value === "HIGH" ? 5 : level.value === "MEDIUM" ? 2 : 1,
                      },
                    })
                  }
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    formData.severity === level.value
                      ? `${level.color} border-current`
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <span className="font-semibold text-foreground">{level.label}</span>
                  <p className="text-xs text-foreground-muted mt-1">{level.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Location */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Location Details</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Region <span className="text-danger">*</span>
                </label>
                <select
                  value={formData.region}
                  onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                >
                  <option value="">Select region</option>
                  {regions.map((region) => (
                    <option key={region} value={region}>{region}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Community / Specific Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Kroo Bay, near the main bridge"
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
            </div>

            <div className="mt-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                <div>
                  <p className="text-sm font-medium text-foreground">Pin the location on the map</p>
                  <p className="text-xs text-foreground-muted">This improves response speed and map accuracy.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!navigator.geolocation) {
                      setError("Geolocation is not supported on this device/browser.");
                      return;
                    }
                    navigator.geolocation.getCurrentPosition(
                      (pos) => {
                        setFormData((f) => ({
                          ...f,
                          coords: { ...f.coords, lat: pos.coords.latitude, lng: pos.coords.longitude },
                        }));
                      },
                      () => setError("Unable to get your location. Please drop a pin on the map."),
                      { enableHighAccuracy: true, timeout: 10_000 }
                    );
                  }}
                  className="inline-flex items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background-secondary transition-colors"
                >
                  Use my current location
                </button>
              </div>
              <LocationPickerMap
                region={formData.region}
                value={formData.coords}
                onChange={(coords) => setFormData({ ...formData, coords })}
              />
              <div className="mt-3 text-xs text-foreground-muted">
                {formData.coords.lat && formData.coords.lng ? (
                  <span className="font-mono">
                    Selected: {formData.coords.lat.toFixed(5)}, {formData.coords.lng.toFixed(5)}
                  </span>
                ) : (
                  <span>No pin selected yet (optional but recommended).</span>
                )}
              </div>
            </div>
          </div>

          {/* Incident Details */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Incident Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Brief Title <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Flash flood in Kroo Bay community"
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Description <span className="text-danger">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  placeholder="Please describe what is happening, what you observed, and any other relevant details..."
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {/* Casualties (optional) */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-2">Estimated Casualties</h2>
            <p className="text-sm text-foreground-muted mb-4">If known, provide estimates. Leave blank if unsure.</p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Injured</label>
                <input
                  type="number"
                  min="0"
                  value={formData.casualties.injured}
                  onChange={(e) => setFormData({ ...formData, casualties: { ...formData.casualties, injured: e.target.value } })}
                  placeholder="0"
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Deceased</label>
                <input
                  type="number"
                  min="0"
                  value={formData.casualties.deceased}
                  onChange={(e) => setFormData({ ...formData, casualties: { ...formData.casualties, deceased: e.target.value } })}
                  placeholder="0"
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Missing</label>
                <input
                  type="number"
                  min="0"
                  value={formData.casualties.missing}
                  onChange={(e) => setFormData({ ...formData, casualties: { ...formData.casualties, missing: e.target.value } })}
                  placeholder="0"
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Contact (optional) */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-2">Your Contact Information</h2>
            <p className="text-sm text-foreground-muted mb-4">Optional, but helps us follow up if needed.</p>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Name</label>
                <input
                  type="text"
                  value={formData.reporterName}
                  onChange={(e) => setFormData({ ...formData, reporterName: e.target.value })}
                  placeholder="Your name"
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
                <input
                  type="tel"
                  value={formData.reporterPhone}
                  onChange={(e) => setFormData({ ...formData, reporterPhone: e.target.value })}
                  placeholder="+232 XX XXX XXXX"
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                <input
                  type="email"
                  value={formData.reporterEmail}
                  onChange={(e) => setFormData({ ...formData, reporterEmail: e.target.value })}
                  placeholder="your@email.com"
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-col sm:flex-row gap-4 justify-end">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground hover:bg-background-secondary transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-danger px-8 py-3 text-sm font-semibold text-white hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Submitting...
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  Submit Report
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

