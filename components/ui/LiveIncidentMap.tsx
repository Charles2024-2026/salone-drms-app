"use client";

import { useEffect, useMemo, useState } from "react";
import IncidentMapWrapper from "@/components/ui/IncidentMapWrapper";

interface IncidentLocation {
  lat: number;
  lng: number;
  address?: string;
  region?: string;
  radiusKm?: number;
}

export interface LiveIncident {
  id: string;
  type: string;
  title: string;
  severity: string;
  status: string;
  location: IncidentLocation;
  createdAt: string;
  updatedAt?: string;
}

interface LiveIncidentMapProps {
  initialIncidents?: LiveIncident[];
  height?: string;
  center?: [number, number];
  zoom?: number;
  singleIncident?: boolean;
  linkPrefix?: string;
  pollIntervalMs?: number;
  includeResolved?: boolean;
  limit?: number;
  defaultShowAffectedAreas?: boolean;
}

export default function LiveIncidentMap({
  initialIncidents = [],
  height,
  center,
  zoom,
  singleIncident,
  linkPrefix,
  pollIntervalMs = 15_000,
  includeResolved = false,
  limit = 200,
  defaultShowAffectedAreas = true,
}: LiveIncidentMapProps) {
  const [incidents, setIncidents] = useState<LiveIncident[]>(initialIncidents);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    params.set("limit", String(limit));
    if (includeResolved) params.set("includeResolved", "true");
    return params.toString();
  }, [includeResolved, limit]);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const res = await fetch(`/api/incidents/active?${query}`, {
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) return;
        const data = (await res.json()) as { incidents?: LiveIncident[]; generatedAt?: string };
        if (cancelled) return;
        if (Array.isArray(data.incidents)) setIncidents(data.incidents);
        if (data.generatedAt) setLastUpdatedAt(data.generatedAt);
      } catch {
        // best-effort; keep last known data
      }
    }

    refresh();
    const id = window.setInterval(refresh, pollIntervalMs);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [pollIntervalMs, query]);

  return (
    <div className="relative">
      <IncidentMapWrapper
        incidents={incidents}
        height={height}
        center={center}
        zoom={zoom}
        singleIncident={singleIncident}
        linkPrefix={linkPrefix}
        defaultShowAffectedAreas={defaultShowAffectedAreas}
      />
      <div className="absolute top-3 right-3 z-[1000] rounded-lg bg-white/95 border border-border px-3 py-1.5 shadow-sm backdrop-blur">
        <div className="flex items-center gap-2 text-xs text-foreground-muted">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-600" />
          </span>
          <span className="font-medium text-foreground">Live</span>
          <span className="hidden sm:inline">
            {lastUpdatedAt ? `Updated ${new Date(lastUpdatedAt).toLocaleTimeString("en-GB")}` : "Updating…"}
          </span>
        </div>
      </div>
    </div>
  );
}


