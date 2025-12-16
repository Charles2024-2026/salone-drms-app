/**
 * Resource Planning Model - Incident volume forecasting for staffing & staging
 * 
 * Uses:
 * 1. Historical incident counts by region/day-of-week
 * 2. Weather forecast adjustments
 * 3. Seasonal trends
 * 
 * Output: Expected incident volume per region for next 7 days
 */

import { REGIONS, RegionDefinition } from "@/lib/weather/regions";
import { prisma } from "@/lib/prisma";
import { getRegionWeatherForecast, getSeasonalMultiplier as _getSeasonalMult } from "./riskModel";

export interface DailyForecast {
  date: string; // ISO date string
  dayOfWeek: string;
  expectedIncidents: number;
  confidenceInterval: { low: number; high: number };
  riskLevel: "LOW" | "NORMAL" | "ELEVATED" | "HIGH";
  staffingRecommendation: "MINIMAL" | "NORMAL" | "INCREASED" | "MAXIMUM";
}

export interface RegionPlan {
  region: string;
  lat: number;
  lng: number;
  weeklyTotal: number;
  avgDaily: number;
  peakDay: string;
  forecasts: DailyForecast[];
  resourceRecommendations: {
    ambulances: number;
    fireTrucks: number;
    rescueTeams: number;
    medicalPersonnel: number;
  };
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Seasonal adjustment for overall incident volume
function getSeasonalVolumeMultiplier(month: number): number {
  // Rainy season (May-Oct) has more incidents
  if (month >= 4 && month <= 9) return 1.5;
  return 0.8;
}

// Day of week patterns (weekends slightly lower for some types)
function getDayOfWeekMultiplier(dayOfWeek: number): number {
  if (dayOfWeek === 0 || dayOfWeek === 6) return 0.85; // Weekend
  if (dayOfWeek === 5) return 1.1; // Friday slightly higher
  return 1.0;
}

/**
 * Fetch historical incident counts by region for the past N days
 */
async function getHistoricalDailyAverages(
  regionName: string,
  daysPast: number = 90
): Promise<{ avgDaily: number; byDayOfWeek: number[] }> {
  const since = new Date(Date.now() - daysPast * 24 * 60 * 60 * 1000);

  const incidents = await prisma.incident.findMany({
    where: {
      createdAt: { gte: since },
    },
    select: {
      createdAt: true,
      location: true,
    },
  });

  // Filter to this region
  const regionIncidents = incidents.filter((inc) => {
    const loc = inc.location as { region?: string } | null;
    return loc?.region === regionName;
  });

  const totalDays = Math.max(daysPast, 1);
  const avgDaily = regionIncidents.length / totalDays;

  // Count by day of week
  const byDayOfWeek = [0, 0, 0, 0, 0, 0, 0];
  const dayOccurrences = [0, 0, 0, 0, 0, 0, 0];
  
  for (let d = 0; d < daysPast; d++) {
    const date = new Date(Date.now() - d * 24 * 60 * 60 * 1000);
    dayOccurrences[date.getDay()]++;
  }

  for (const inc of regionIncidents) {
    byDayOfWeek[inc.createdAt.getDay()]++;
  }

  // Convert to averages
  const avgByDay = byDayOfWeek.map((count, i) => 
    dayOccurrences[i] > 0 ? count / dayOccurrences[i] : avgDaily
  );

  return { avgDaily, byDayOfWeek: avgByDay };
}

function forecastToStaffing(expected: number): DailyForecast["staffingRecommendation"] {
  if (expected >= 3) return "MAXIMUM";
  if (expected >= 2) return "INCREASED";
  if (expected >= 1) return "NORMAL";
  return "MINIMAL";
}

function forecastToRiskLevel(expected: number, avgDaily: number): DailyForecast["riskLevel"] {
  const ratio = avgDaily > 0 ? expected / avgDaily : expected;
  if (ratio >= 2) return "HIGH";
  if (ratio >= 1.3) return "ELEVATED";
  if (ratio >= 0.7) return "NORMAL";
  return "LOW";
}

/**
 * Calculate resource recommendations based on expected volume
 */
function calculateResourceRecommendations(weeklyTotal: number, avgDaily: number) {
  const base = Math.max(avgDaily, 0.5);
  
  return {
    ambulances: Math.max(1, Math.ceil(base * 0.8)),
    fireTrucks: Math.max(1, Math.ceil(base * 0.5)),
    rescueTeams: Math.max(1, Math.ceil(base * 1.2)),
    medicalPersonnel: Math.max(2, Math.ceil(base * 2)),
  };
}

/**
 * Generate 7-day forecast for a single region
 */
export async function generateRegionPlan(region: RegionDefinition): Promise<RegionPlan> {
  const [historical, weather] = await Promise.all([
    getHistoricalDailyAverages(region.label, 90),
    getRegionWeatherForecast(region),
  ]);

  const forecasts: DailyForecast[] = [];
  const month = new Date().getMonth();
  const seasonalMult = getSeasonalVolumeMultiplier(month);

  // Weather adjustment (more rain = more flood/landslide incidents)
  const weatherMult = 1 + Math.min(weather.precipitationMm / 50, 1.5);

  for (let d = 0; d < 7; d++) {
    const date = new Date(Date.now() + d * 24 * 60 * 60 * 1000);
    const dayOfWeek = date.getDay();
    const dayMult = getDayOfWeekMultiplier(dayOfWeek);

    // Use historical day-of-week average if available, else overall average
    const baseExpected = historical.byDayOfWeek[dayOfWeek] || historical.avgDaily;
    
    // Apply multipliers
    let expected = baseExpected * seasonalMult * dayMult;
    
    // Weather only affects first 2 days (forecast accuracy)
    if (d < 2) {
      expected *= weatherMult;
    }

    // Confidence interval (wider for further days)
    const uncertainty = 0.3 + d * 0.1;
    const low = Math.max(0, expected * (1 - uncertainty));
    const high = expected * (1 + uncertainty);

    forecasts.push({
      date: date.toISOString().split("T")[0],
      dayOfWeek: DAY_NAMES[dayOfWeek],
      expectedIncidents: Math.round(expected * 100) / 100,
      confidenceInterval: {
        low: Math.round(low * 100) / 100,
        high: Math.round(high * 100) / 100,
      },
      riskLevel: forecastToRiskLevel(expected, historical.avgDaily),
      staffingRecommendation: forecastToStaffing(expected),
    });
  }

  const weeklyTotal = forecasts.reduce((sum, f) => sum + f.expectedIncidents, 0);
  const avgDaily = weeklyTotal / 7;
  const peakDay = forecasts.reduce((max, f) => 
    f.expectedIncidents > max.expectedIncidents ? f : max
  );

  return {
    region: region.label,
    lat: region.lat,
    lng: region.lng,
    weeklyTotal: Math.round(weeklyTotal * 100) / 100,
    avgDaily: Math.round(avgDaily * 100) / 100,
    peakDay: peakDay.dayOfWeek,
    forecasts,
    resourceRecommendations: calculateResourceRecommendations(weeklyTotal, avgDaily),
  };
}

/**
 * Generate planning data for all regions
 */
export async function generateAllRegionPlans(): Promise<RegionPlan[]> {
  const plans: RegionPlan[] = [];

  for (const region of REGIONS) {
    const plan = await generateRegionPlan(region);
    plans.push(plan);
  }

  return plans.sort((a, b) => b.weeklyTotal - a.weeklyTotal);
}

