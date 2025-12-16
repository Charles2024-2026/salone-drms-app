"use client";

import { useState } from "react";

export default function WeatherSyncButton() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setError(null);
    setIsSyncing(true);
    try {
      const res = await fetch("/api/weather/sync", { method: "POST" });
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as any;
        setError(json?.error || "Sync failed");
        return;
      }
      window.location.reload();
    } catch {
      setError("Sync failed");
    } finally {
      setIsSyncing(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onClick}
        disabled={isSyncing}
        className="inline-flex items-center justify-center w-full rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSyncing ? "Refreshing…" : "Refresh weather alerts"}
      </button>
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  );
}


