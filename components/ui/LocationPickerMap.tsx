"use client";

import { Fragment, useEffect, useMemo, useState } from "react";

type LocationValue = {
  lat: number | null;
  lng: number | null;
  radiusKm?: number | null;
};

export default function LocationPickerMap(props: {
  value: LocationValue;
  onChange: (value: LocationValue) => void;
  height?: string;
  region?: string;
}) {
  const { value, onChange, height = "320px", region } = props;

  const [MapComponents, setMapComponents] = useState<any>(null);
  const [L, setL] = useState<any>(null);

  const defaultCenter = useMemo<[number, number]>(() => {
    // Rough centroids for Sierra Leone regions.
    const regionCenters: Record<string, [number, number]> = {
      "Western Area Urban": [8.4844, -13.2344],
      "Western Area Rural": [8.3456, -13.0678],
      Northern: [9.6, -12.4],
      Southern: [7.75, -12.37],
      Eastern: [8.62, -10.97],
    };
    return (region && regionCenters[region]) || [8.4606, -11.7799];
  }, [region]);

  useEffect(() => {
    const load = async () => {
      const leaflet = await import("leaflet");
      const reactLeaflet = await import("react-leaflet");

      delete (leaflet.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
      leaflet.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
      });

      setL(leaflet);
      setMapComponents({
        MapContainer: reactLeaflet.MapContainer,
        TileLayer: reactLeaflet.TileLayer,
        Marker: reactLeaflet.Marker,
        Circle: reactLeaflet.Circle,
        useMapEvents: reactLeaflet.useMapEvents,
      });
    };

    load();
  }, []);

  if (!MapComponents || !L) {
    return (
      <div style={{ height }} className="rounded-lg border border-border bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center animate-pulse">
        <p className="text-sm text-foreground-muted">Loading map…</p>
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker, Circle, useMapEvents } = MapComponents;

  function ClickToSetPin() {
    useMapEvents({
      click(e: any) {
        onChange({ ...value, lat: e.latlng.lat, lng: e.latlng.lng });
      },
    });
    return null;
  }

  const hasPoint = typeof value.lat === "number" && typeof value.lng === "number";
  const center: [number, number] = hasPoint ? [value.lat as number, value.lng as number] : defaultCenter;
  const radiusMeters = Math.max(250, Number(value.radiusKm || 0) * 1000);

  return (
    <div style={{ height }} className="rounded-lg overflow-hidden border border-border relative z-0">
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/leaflet.css" />
      <MapContainer center={center} zoom={hasPoint ? 14 : 9} scrollWheelZoom={true} style={{ height: "100%", width: "100%" }}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <ClickToSetPin />
        {hasPoint ? (
          <Fragment>
            <Circle
              center={[value.lat as number, value.lng as number]}
              radius={radiusMeters}
              pathOptions={{ color: "#2563eb", fillColor: "#2563eb", fillOpacity: 0.12, weight: 2, dashArray: "6 6" }}
            />
            <Marker position={[value.lat as number, value.lng as number]} />
          </Fragment>
        ) : null}
      </MapContainer>
      <div className="absolute bottom-3 left-3 z-[1000] rounded-lg bg-white/95 border border-border px-3 py-2 shadow-sm backdrop-blur">
        <p className="text-xs text-foreground-muted">
          Click map to drop a pin{value.radiusKm ? ` (~${value.radiusKm}km radius)` : ""}.
        </p>
      </div>
    </div>
  );
}


