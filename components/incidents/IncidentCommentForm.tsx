"use client";

import { useState } from "react";

interface IncidentCommentFormProps {
  incidentId: string;
  onSuccess: () => void;
}

export default function IncidentCommentForm({ incidentId, onSuccess }: IncidentCommentFormProps) {
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!text.trim()) {
      setError("Comment text is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incidentId,
          text: text.trim(),
        }),
      });

      const json = (await res.json().catch(() => null)) as any;
      if (!res.ok) {
        setError(json?.error || "Failed to post comment.");
        setIsSubmitting(false);
        return;
      }

      setText("");
      onSuccess();
    } catch {
      setError("Failed to post comment.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="bg-danger-light border border-danger/30 rounded-lg p-3">
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      <div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-border bg-white px-4 py-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
          placeholder="Add a comment..."
          required
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || !text.trim()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Posting..." : "Post Comment"}
        </button>
      </div>
    </form>
  );
}

