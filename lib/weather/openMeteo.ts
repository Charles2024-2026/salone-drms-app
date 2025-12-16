export type OpenMeteoSummary = {
  maxPrecipMmPerHour: number;
  maxWindKmh: number;
  startsAtIso: string;
  endsAtIso: string;
  raw?: unknown;
};

export async function fetch48hSummary(params: { lat: number; lng: number }) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(params.lat));
  url.searchParams.set("longitude", String(params.lng));
  url.searchParams.set("hourly", "precipitation,wind_speed_10m");
  url.searchParams.set("forecast_days", "2");
  url.searchParams.set("timezone", "UTC");
  url.searchParams.set("wind_speed_unit", "kmh");

  const res = await fetch(url.toString(), { method: "GET" });
  if (!res.ok) throw new Error(`Open-Meteo error (${res.status})`);

  const json = (await res.json()) as any;
  const times: string[] = json?.hourly?.time ?? [];
  const precipitation: number[] = json?.hourly?.precipitation ?? [];
  const wind: number[] = json?.hourly?.wind_speed_10m ?? [];

  const maxPrecip = precipitation.reduce((m, v) => (typeof v === "number" && v > m ? v : m), 0);
  const maxWind = wind.reduce((m, v) => (typeof v === "number" && v > m ? v : m), 0);

  return {
    maxPrecipMmPerHour: maxPrecip,
    maxWindKmh: maxWind,
    startsAtIso: times[0] || new Date().toISOString(),
    endsAtIso: times[times.length - 1] || new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
    raw: json,
  } satisfies OpenMeteoSummary;
}

export function severityFromThresholds(params: { maxPrecipMmPerHour: number; maxWindKmh: number }) {
  // Precip thresholds (mm/hour)
  const precip = params.maxPrecipMmPerHour;
  const wind = params.maxWindKmh;

  const precipSeverity =
    precip >= 30 ? "CRITICAL" : precip >= 20 ? "HIGH" : precip >= 10 ? "MEDIUM" : precip >= 5 ? "LOW" : null;
  const windSeverity = wind >= 70 ? "CRITICAL" : wind >= 55 ? "HIGH" : wind >= 40 ? "MEDIUM" : wind >= 30 ? "LOW" : null;

  // Return the higher severity
  const order = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 } as const;
  const best = [precipSeverity, windSeverity].filter(Boolean).sort((a, b) => order[b as keyof typeof order] - order[a as keyof typeof order])[0] as
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL"
    | undefined;

  return { precipSeverity, windSeverity, overall: best ?? null };
}


