"use client";

import dynamic from "next/dynamic";

// Dynamic import with ssr: false must be in a Client Component
const IncidentMap = dynamic(() => import("@/components/ui/IncidentMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full min-h-[200px] bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center animate-pulse">
      <div className="text-center">
        <svg className="h-10 w-10 text-foreground-muted/30 mx-auto mb-2 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <p className="text-sm text-foreground-muted">Loading map...</p>
      </div>
    </div>
  ),
});

interface IncidentLocation {
  lat: number;
  lng: number;
  address?: string;
  region?: string;
  radiusKm?: number;
}

interface Incident {
  id: string;
  type: string;
  title: string;
  severity: string;
  status: string;
  location: IncidentLocation;
  createdAt: string;
}

interface IncidentMapWrapperProps {
  incidents: Incident[];
  height?: string;
  center?: [number, number];
  zoom?: number;
  singleIncident?: boolean;
  linkPrefix?: string;
  defaultShowAffectedAreas?: boolean;
}

export default function IncidentMapWrapper(props: IncidentMapWrapperProps) {
  return <IncidentMap {...props} />;
}

