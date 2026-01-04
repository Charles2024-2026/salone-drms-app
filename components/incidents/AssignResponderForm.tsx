"use client";

import { useState, useEffect } from "react";

interface Responder {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  agency: { id: string; name: string } | null;
}

interface AssignResponderFormProps {
  incidentId: string;
  existingAssignments: string[]; // Array of user IDs already assigned
  onSuccess: () => void;
  onCancel: () => void;
}

const assignmentRoles = [
  { value: "LEAD", label: "Lead" },
  { value: "MEDICAL", label: "Medical" },
  { value: "LOGISTICS", label: "Logistics" },
  { value: "COMMUNICATION", label: "Communication" },
  { value: "SEARCH_RESCUE", label: "Search & Rescue" },
] as const;

export default function AssignResponderForm({
  incidentId,
  existingAssignments,
  onSuccess,
  onCancel,
}: AssignResponderFormProps) {
  const [responders, setResponders] = useState<Responder[]>([]);
  const [selectedResponderId, setSelectedResponderId] = useState("");
  const [selectedRole, setSelectedRole] = useState("LEAD");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch responders
    fetch("/api/responders")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setResponders(data.responders || []);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch responders:", err);
        setError("Failed to load responders");
        setLoading(false);
      });
  }, []);

  const availableResponders = responders.filter((r) => !existingAssignments.includes(r.id));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedResponderId) {
      setError("Please select a responder");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/incidents/${incidentId}/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedResponderId,
          role: selectedRole,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to assign responder");
        setIsSubmitting(false);
        return;
      }

      // Success
      onSuccess();
    } catch (err) {
      console.error("Error assigning responder:", err);
      setError("An unexpected error occurred");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-danger-light border border-danger/30 rounded-lg p-3">
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-foreground-muted">Loading responders...</div>
      ) : (
        <>
          {/* Responder Selection */}
          <div>
            <label htmlFor="responder" className="block text-sm font-medium text-foreground mb-2">
              Select Responder *
            </label>
            {availableResponders.length === 0 ? (
              <div className="w-full rounded-lg border border-border bg-slate-50 px-4 py-3 text-sm text-foreground-muted">
                No available responders (all responders are already assigned to this incident)
              </div>
            ) : (
              <select
                id="responder"
                value={selectedResponderId}
                onChange={(e) => setSelectedResponderId(e.target.value)}
                className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                required
              >
                <option value="">Select a responder...</option>
                {availableResponders.map((responder) => (
                  <option key={responder.id} value={responder.id}>
                    {responder.name || responder.email}
                    {responder.agency ? ` (${responder.agency.name})` : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Assignment Role */}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-foreground mb-2">
              Assignment Role *
            </label>
            <select
              id="role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full rounded-lg border border-border bg-white px-4 py-3 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              required
            >
              {assignmentRoles.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2 pb-4">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background-secondary transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || availableResponders.length === 0}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Assigning..." : "Assign Responder"}
            </button>
          </div>
        </>
      )}
    </form>
  );
}

