"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";

// Types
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

interface IncidentMapProps {
  incidents: Incident[];
  height?: string;
  center?: [number, number];
  zoom?: number;
  singleIncident?: boolean;
  linkPrefix?: string;
  defaultShowAffectedAreas?: boolean;
}

const typeIcons: Record<string, string> = {
  FLOOD: "🌊",
  LANDSLIDE: "⛰️",
  FIRE: "🔥",
  EARTHQUAKE: "📳",
  STORM: "🌪️",
  DROUGHT: "☀️",
  EPIDEMIC: "🏥",
  INDUSTRIAL_ACCIDENT: "🏭",
  TRANSPORT_ACCIDENT: "🚗",
  OTHER: "⚠️",
};

const severityColors: Record<string, string> = {
  LOW: "#22c55e",
  MEDIUM: "#eab308",
  HIGH: "#f97316",
  CRITICAL: "#ef4444",
};

export default function IncidentMap({
  incidents,
  height = "400px",
  center,
  zoom = 9,
  singleIncident = false,
  linkPrefix = "/situation",
  defaultShowAffectedAreas = true,
}: IncidentMapProps) {
  const [MapComponents, setMapComponents] = useState<{
    MapContainer: React.ComponentType<React.ComponentProps<"div"> & { center: [number, number]; zoom: number; scrollWheelZoom: boolean; style: React.CSSProperties }>;
    TileLayer: React.ComponentType<{ attribution: string; url: string }>;
    Marker: React.ComponentType<{ position: [number, number]; icon?: L.Icon }>;
    Popup: React.ComponentType<{ children: React.ReactNode }>;
    CircleMarker: React.ComponentType<{ center: [number, number]; radius: number; pathOptions: { color: string; fillColor: string; fillOpacity: number } }>;
    Circle: React.ComponentType<{ center: [number, number]; radius: number; pathOptions?: { color?: string; fillColor?: string; fillOpacity?: number; weight?: number; dashArray?: string } }>;
  } | null>(null);
  const [L, setL] = useState<typeof import("leaflet") | null>(null);
  const [showAffectedAreas, setShowAffectedAreas] = useState(defaultShowAffectedAreas);

  // Sierra Leone center coordinates
  const defaultCenter: [number, number] = center || [8.4606, -11.7799];

  useEffect(() => {
    // Dynamic import for client-side only
    const loadMap = async () => {
      const leaflet = await import("leaflet");
      const reactLeaflet = await import("react-leaflet");
      
      // Fix for default marker icons
      delete (leaflet.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
      leaflet.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
      });

      setL(leaflet);
      setMapComponents({
        MapContainer: reactLeaflet.MapContainer as typeof MapComponents extends null ? never : NonNullable<typeof MapComponents>["MapContainer"],
        TileLayer: reactLeaflet.TileLayer as typeof MapComponents extends null ? never : NonNullable<typeof MapComponents>["TileLayer"],
        Marker: reactLeaflet.Marker as typeof MapComponents extends null ? never : NonNullable<typeof MapComponents>["Marker"],
        Popup: reactLeaflet.Popup as typeof MapComponents extends null ? never : NonNullable<typeof MapComponents>["Popup"],
        CircleMarker: reactLeaflet.CircleMarker as typeof MapComponents extends null ? never : NonNullable<typeof MapComponents>["CircleMarker"],
        Circle: reactLeaflet.Circle as typeof MapComponents extends null ? never : NonNullable<typeof MapComponents>["Circle"],
      });
    };

    loadMap();
  }, []);

  if (!MapComponents || !L) {
    return (
      <div 
        style={{ height }} 
        className="bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center animate-pulse"
      >
        <div className="text-center">
          <svg className="h-12 w-12 text-foreground-muted/30 mx-auto mb-2 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-sm text-foreground-muted">Loading map...</p>
        </div>
      </div>
    );
  }

  const { MapContainer, TileLayer, Popup, CircleMarker } = MapComponents;
  const { Circle } = MapComponents;

  // Calculate center from incidents if not provided and not single incident
  let mapCenter = defaultCenter;
  let mapZoom = zoom;
  
  if (incidents.length > 0) {
    if (singleIncident && incidents[0]?.location?.lat && incidents[0]?.location?.lng) {
      mapCenter = [incidents[0].location.lat, incidents[0].location.lng];
      mapZoom = 14;
    } else if (!center) {
      // Calculate bounds center
      const validIncidents = incidents.filter(i => i.location?.lat && i.location?.lng);
      if (validIncidents.length > 0) {
        const avgLat = validIncidents.reduce((sum, i) => sum + i.location.lat, 0) / validIncidents.length;
        const avgLng = validIncidents.reduce((sum, i) => sum + i.location.lng, 0) / validIncidents.length;
        mapCenter = [avgLat, avgLng];
      }
    }
  }

  return (
    <div style={{ height }} className="rounded-lg overflow-hidden relative z-0">
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/leaflet.css"
      />
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {incidents.map((incident) => {
          if (!incident.location?.lat || !incident.location?.lng) return null;
          
          const color = severityColors[incident.severity] || "#6b7280";
          const radius = singleIncident ? 15 : (incident.severity === "CRITICAL" ? 12 : incident.severity === "HIGH" ? 10 : 8);
          const radiusKm =
            incident.location.radiusKm ??
            (incident.severity === "CRITICAL"
              ? 8
              : incident.severity === "HIGH"
                ? 5
                : incident.severity === "MEDIUM"
                  ? 2
                  : 1);
          
          return (
            <Fragment key={incident.id}>
              {showAffectedAreas && (
                <Circle
                  center={[incident.location.lat, incident.location.lng]}
                  radius={Math.max(250, radiusKm * 1000)}
                  pathOptions={{
                    color,
                    fillColor: color,
                    fillOpacity: 0.12,
                    weight: 2,
                    dashArray: "6 6",
                  }}
                />
              )}
              <CircleMarker
                center={[incident.location.lat, incident.location.lng]}
                radius={radius}
                pathOptions={{
                  color: color,
                  fillColor: color,
                  fillOpacity: 0.7,
                }}
              >
                <Popup>
                  <div className="min-w-[200px]">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xl">{typeIcons[incident.type] || "⚠️"}</span>
                      <span
                        className="px-2 py-0.5 rounded text-xs font-medium text-white"
                        style={{ backgroundColor: color }}
                      >
                        {incident.severity}
                      </span>
                    </div>
                    <h3 className="font-semibold text-foreground text-sm mb-1">{incident.title}</h3>
                    <p className="text-xs text-foreground-muted mb-2">
                      {incident.location.address || incident.location.region || "Unknown location"}
                    </p>
                    <p className="text-xs text-foreground-muted mb-2">
                      Estimated affected area: ~{radiusKm}km radius
                    </p>
                    <p className="text-xs text-foreground-muted mb-3">
                      {new Date(incident.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    {!singleIncident && (
                      <Link
                        href={`${linkPrefix}/${incident.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        View details
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            </Fragment>
          );
        })}
      </MapContainer>
      
      {/* Affected area toggle */}
      {!singleIncident && incidents.length > 0 && (
        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg px-3 py-2 z-[1000]">
          <label className="flex items-center gap-2 text-xs text-foreground select-none cursor-pointer">
            <input
              type="checkbox"
              checked={showAffectedAreas}
              onChange={(e) => setShowAffectedAreas(e.target.checked)}
              className="h-3.5 w-3.5 accent-primary"
            />
            Show affected areas
          </label>
        </div>
      )}

      {/* Legend */}
      {!singleIncident && incidents.length > 0 && (
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3 z-[1000]">
          <p className="text-xs font-medium text-foreground mb-2">Severity</p>
          <div className="space-y-1">
            {Object.entries(severityColors).map(([severity, color]) => (
              <div key={severity} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs text-foreground-muted">{severity}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

