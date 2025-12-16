/**
 * Risk Model - Bayesian-inspired risk scoring for disaster prediction
 * 
 * This model uses:
 * 1. Weather data (precipitation, wind speed) as features
 * 2. Historical incident rates per region/type as priors
 * 3. Seasonal adjustments (rainy season in Sierra Leone: May-October)
 * 
 * Output: P(incident_type | weather, region, season) for next 24h
 */

import { REGIONS, RegionDefinition } from "@/lib/weather/regions";
import { prisma } from "@/lib/prisma";

// Incident types we can predict
export type PredictableIncident = "FLOOD" | "LANDSLIDE" | "STORM" | "FIRE" | "DROUGHT";

export interface RiskPrediction {
  region: string;
  incidentType: PredictableIncident;
  probability: number; // 0-1
  riskLevel: "LOW" | "MODERATE" | "HIGH" | "VERY_HIGH";
  factors: string[];
  confidence: number; // 0-1 based on data availability
}

export interface RegionRisk {
  region: string;
  lat: number;
  lng: number;
  overallRisk: number;
  predictions: RiskPrediction[];
}

// Weather thresholds that increase risk
const THRESHOLDS = {
  FLOOD: { precipMm: 30, precipHeavy: 60 },
  LANDSLIDE: { precipMm: 40, precipHeavy: 80, slopeRisk: true },
  STORM: { windKmh: 40, windHeavy: 60 },
  FIRE: { precipMm: 5, tempC: 32, humidityLow: 40 },
  DROUGHT: { dryDays: 14, precipMm: 2 },
};

// Base rates (prior probabilities) - would be learned from historical data
const BASE_RATES: Record<PredictableIncident, number> = {
  FLOOD: 0.08,
  LANDSLIDE: 0.04,
  STORM: 0.06,
  FIRE: 0.05,
  DROUGHT: 0.02,
};

// Seasonal multipliers (Sierra Leone rainy season: May-October)
function getSeasonalMultiplier(month: number, type: PredictableIncident): number {
  const isRainySeason = month >= 4 && month <= 9; // May (4) to October (9)
  
  switch (type) {
    case "FLOOD":
    case "LANDSLIDE":
      return isRainySeason ? 2.5 : 0.4;
    case "STORM":
      return isRainySeason ? 2.0 : 0.5;
    case "FIRE":
      return isRainySeason ? 0.3 : 1.8;
    case "DROUGHT":
      return isRainySeason ? 0.2 : 2.0;
    default:
      return 1.0;
  }
}

// Region-specific risk factors (terrain, history)
const REGION_FACTORS: Record<string, Partial<Record<PredictableIncident, number>>> = {
  "Western Area Urban": { FLOOD: 1.5, FIRE: 1.3 },
  "Western Area Rural": { LANDSLIDE: 1.8, FLOOD: 1.2 },
  "Northern": { FLOOD: 1.1, DROUGHT: 1.3 },
  "Southern": { FLOOD: 1.0, STORM: 1.2 },
  "Eastern": { DROUGHT: 1.4, FIRE: 1.2 },
};

interface WeatherData {
  precipitationMm: number;
  windSpeedKmh: number;
  temperatureC: number;
  humidityPercent: number;
}

function calculateWeatherRiskFactor(
  weather: WeatherData,
  type: PredictableIncident
): { factor: number; reasons: string[] } {
  const reasons: string[] = [];
  let factor = 1.0;

  switch (type) {
    case "FLOOD":
      if (weather.precipitationMm >= THRESHOLDS.FLOOD.precipHeavy) {
        factor *= 4.0;
        reasons.push(`Heavy rainfall expected (${weather.precipitationMm.toFixed(0)}mm)`);
      } else if (weather.precipitationMm >= THRESHOLDS.FLOOD.precipMm) {
        factor *= 2.5;
        reasons.push(`Moderate rainfall expected (${weather.precipitationMm.toFixed(0)}mm)`);
      }
      break;

    case "LANDSLIDE":
      if (weather.precipitationMm >= THRESHOLDS.LANDSLIDE.precipHeavy) {
        factor *= 5.0;
        reasons.push(`Very heavy rainfall (${weather.precipitationMm.toFixed(0)}mm) - high landslide risk`);
      } else if (weather.precipitationMm >= THRESHOLDS.LANDSLIDE.precipMm) {
        factor *= 3.0;
        reasons.push(`Significant rainfall on slopes`);
      }
      break;

    case "STORM":
      if (weather.windSpeedKmh >= THRESHOLDS.STORM.windHeavy) {
        factor *= 4.0;
        reasons.push(`High winds forecast (${weather.windSpeedKmh.toFixed(0)} km/h)`);
      } else if (weather.windSpeedKmh >= THRESHOLDS.STORM.windKmh) {
        factor *= 2.0;
        reasons.push(`Elevated wind speeds`);
      }
      if (weather.precipitationMm > 20) {
        factor *= 1.5;
        reasons.push(`Combined with heavy rain`);
      }
      break;

    case "FIRE":
      if (weather.precipitationMm < THRESHOLDS.FIRE.precipMm) {
        if (weather.temperatureC >= THRESHOLDS.FIRE.tempC) {
          factor *= 3.0;
          reasons.push(`Hot and dry conditions (${weather.temperatureC.toFixed(0)}°C)`);
        }
        if (weather.humidityPercent < THRESHOLDS.FIRE.humidityLow) {
          factor *= 2.0;
          reasons.push(`Low humidity (${weather.humidityPercent.toFixed(0)}%)`);
        }
      }
      break;

    case "DROUGHT":
      if (weather.precipitationMm < THRESHOLDS.DROUGHT.precipMm) {
        factor *= 2.0;
        reasons.push(`Very low precipitation expected`);
      }
      break;
  }

  return { factor, reasons };
}

function riskToLevel(probability: number): RiskPrediction["riskLevel"] {
  if (probability >= 0.6) return "VERY_HIGH";
  if (probability >= 0.35) return "HIGH";
  if (probability >= 0.15) return "MODERATE";
  return "LOW";
}

export async function calculateRegionRisk(
  region: RegionDefinition,
  weather: WeatherData,
  historicalCounts?: Record<PredictableIncident, number>
): Promise<RegionRisk> {
  const month = new Date().getMonth();
  const predictions: RiskPrediction[] = [];
  const incidentTypes: PredictableIncident[] = ["FLOOD", "LANDSLIDE", "STORM", "FIRE", "DROUGHT"];

  for (const type of incidentTypes) {
    const baseRate = BASE_RATES[type];
    const seasonalMult = getSeasonalMultiplier(month, type);
    const regionMult = REGION_FACTORS[region.label]?.[type] || 1.0;
    const { factor: weatherFactor, reasons } = calculateWeatherRiskFactor(weather, type);

    // Historical adjustment (if we have data)
    let historicalMult = 1.0;
    if (historicalCounts && historicalCounts[type] > 0) {
      // More historical incidents = higher risk
      historicalMult = 1 + Math.min(historicalCounts[type] / 10, 1.0);
      if (historicalCounts[type] >= 3) {
        reasons.push(`${historicalCounts[type]} similar incidents in past 30 days`);
      }
    }

    // Combine factors (capped at 0.95)
    let probability = Math.min(
      baseRate * seasonalMult * regionMult * weatherFactor * historicalMult,
      0.95
    );

    // Confidence based on data availability
    const confidence = historicalCounts ? 0.75 : 0.5;

    const factors = [...reasons];
    if (seasonalMult > 1.5) factors.push("Rainy season elevated risk");
    if (regionMult > 1.2) factors.push("Region historically prone to this incident type");

    predictions.push({
      region: region.label,
      incidentType: type,
      probability,
      riskLevel: riskToLevel(probability),
      factors,
      confidence,
    });
  }

  // Overall risk = max of individual risks
  const overallRisk = Math.max(...predictions.map((p) => p.probability));

  return {
    region: region.label,
    lat: region.lat,
    lng: region.lng,
    overallRisk,
    predictions: predictions.sort((a, b) => b.probability - a.probability),
  };
}

/**
 * Fetch recent incident counts by region and type for historical adjustment
 */
export async function getHistoricalIncidentCounts(
  regionName: string,
  daysPast: number = 30
): Promise<Record<PredictableIncident, number>> {
  const since = new Date(Date.now() - daysPast * 24 * 60 * 60 * 1000);

  const incidents = await prisma.incident.findMany({
    where: {
      createdAt: { gte: since },
    },
    select: {
      type: true,
      location: true,
    },
  });

  const counts: Record<PredictableIncident, number> = {
    FLOOD: 0,
    LANDSLIDE: 0,
    STORM: 0,
    FIRE: 0,
    DROUGHT: 0,
  };

  for (const inc of incidents) {
    const loc = inc.location as { region?: string } | null;
    if (loc?.region === regionName && inc.type in counts) {
      counts[inc.type as PredictableIncident]++;
    }
  }

  return counts;
}

/**
 * Fetch weather forecast for a region (simplified - uses Open-Meteo)
 */
export async function getRegionWeatherForecast(region: RegionDefinition): Promise<WeatherData> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${region.lat}&longitude=${region.lng}&hourly=precipitation,wind_speed_10m,temperature_2m,relative_humidity_2m&forecast_days=1&timezone=auto`;
    const res = await fetch(url, { next: { revalidate: 1800 } }); // cache 30 min
    if (!res.ok) throw new Error("Weather API error");

    const data = await res.json();
    const hourly = data.hourly || {};

    // Aggregate next 24h
    const precip = (hourly.precipitation || []).slice(0, 24);
    const wind = (hourly.wind_speed_10m || []).slice(0, 24);
    const temp = (hourly.temperature_2m || []).slice(0, 24);
    const humidity = (hourly.relative_humidity_2m || []).slice(0, 24);

    return {
      precipitationMm: precip.reduce((a: number, b: number) => a + (b || 0), 0),
      windSpeedKmh: Math.max(...wind.map((w: number) => w || 0)),
      temperatureC: Math.max(...temp.map((t: number) => t || 0)),
      humidityPercent: humidity.length ? humidity.reduce((a: number, b: number) => a + (b || 0), 0) / humidity.length : 60,
    };
  } catch {
    // Fallback to neutral weather
    return { precipitationMm: 5, windSpeedKmh: 10, temperatureC: 28, humidityPercent: 70 };
  }
}

/**
 * Main entry point: calculate risk for all regions
 */
export async function calculateAllRegionsRisk(): Promise<RegionRisk[]> {
  const results: RegionRisk[] = [];

  for (const region of REGIONS) {
    const [weather, historical] = await Promise.all([
      getRegionWeatherForecast(region),
      getHistoricalIncidentCounts(region.label),
    ]);

    const risk = await calculateRegionRisk(region, weather, historical);
    results.push(risk);
  }

  return results.sort((a, b) => b.overallRisk - a.overallRisk);
}

