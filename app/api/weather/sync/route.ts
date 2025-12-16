import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { REGIONS } from "@/lib/weather/regions";
import { fetch48hSummary, severityFromThresholds } from "@/lib/weather/openMeteo";

function isAllowed(role?: string) {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "COORDINATOR";
}

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = session.user as { id?: string; role?: string };
  if (!user?.id || !isAllowed(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const now = new Date();

  // Expire any derived alerts past validity
  await prisma.weatherAlert.updateMany({
    where: { source: "Open-Meteo (derived)", isActive: true, validTo: { lt: now } },
    data: { isActive: false },
  });

  const createdOrUpdated: string[] = [];
  const deactivated: string[] = [];
  const errors: Array<{ region: string; error: string }> = [];

  for (const region of REGIONS) {
    try {
      const summary = await fetch48hSummary({ lat: region.lat, lng: region.lng });
      const sev = severityFromThresholds({
        maxPrecipMmPerHour: summary.maxPrecipMmPerHour,
        maxWindKmh: summary.maxWindKmh,
      });

      // Decide which alert types to raise
      const shouldRain = summary.maxPrecipMmPerHour >= 10;
      const shouldWind = summary.maxWindKmh >= 40;

      const desiredAlerts: Array<{ type: string; title: string; description: string; severity: any; data: any }> = [];

      if (shouldRain) {
        desiredAlerts.push({
          type: "Heavy Rainfall",
          title: `Heavy Rainfall Risk - ${region.label}`,
          description: `Forecast shows up to ${summary.maxPrecipMmPerHour.toFixed(1)}mm/hour rainfall within the next 48 hours. Risk of flash floods and landslides.`,
          severity: (sev.precipSeverity || "MEDIUM") as any,
          data: { ...summary, derived: { trigger: "precipitation", thresholdMmPerHour: 10 } },
        });
      }

      if (shouldWind) {
        desiredAlerts.push({
          type: "Strong Wind",
          title: `Strong Wind Risk - ${region.label}`,
          description: `Forecast shows up to ${summary.maxWindKmh.toFixed(0)}km/h winds within the next 48 hours. Secure loose objects and monitor vulnerable structures.`,
          severity: (sev.windSeverity || "MEDIUM") as any,
          data: { ...summary, derived: { trigger: "wind_speed_10m", thresholdKmh: 40 } },
        });
      }

      // Deactivate any existing derived alerts for this region that we no longer want
      const activeExisting = await prisma.weatherAlert.findMany({
        where: {
          source: "Open-Meteo (derived)",
          isActive: true,
          affectedRegions: { hasSome: region.affectedRegions },
        },
        select: { id: true, type: true },
      });

      for (const existing of activeExisting) {
        if (!desiredAlerts.some((d) => d.type === existing.type)) {
          await prisma.weatherAlert.update({ where: { id: existing.id }, data: { isActive: false } });
          deactivated.push(existing.id);
        }
      }

      // Upsert desired alerts (best-effort using "latest active same type + affectedRegions")
      for (const d of desiredAlerts) {
        const existing = await prisma.weatherAlert.findFirst({
          where: {
            source: "Open-Meteo (derived)",
            type: d.type,
            isActive: true,
            affectedRegions: { hasSome: region.affectedRegions },
            createdAt: { gte: new Date(now.getTime() - 6 * 60 * 60 * 1000) },
          },
          orderBy: { createdAt: "desc" },
        });

        if (existing) {
          await prisma.weatherAlert.update({
            where: { id: existing.id },
            data: {
              severity: d.severity,
              title: d.title,
              description: d.description,
              validFrom: now,
              validTo: new Date(now.getTime() + 48 * 60 * 60 * 1000),
              isActive: true,
              data: d.data,
            },
          });
          createdOrUpdated.push(existing.id);
        } else {
          const created = await prisma.weatherAlert.create({
            data: {
              source: "Open-Meteo (derived)",
              type: d.type,
              severity: d.severity,
              title: d.title,
              description: d.description,
              affectedRegions: region.affectedRegions,
              validFrom: now,
              validTo: new Date(now.getTime() + 48 * 60 * 60 * 1000),
              isActive: true,
              data: d.data,
            },
          });
          createdOrUpdated.push(created.id);
        }
      }
    } catch (e: unknown) {
      errors.push({ region: region.label, error: String(e) });
    }
  }

  await prisma.auditLog.create({
    data: {
      action: "WEATHER_SYNC",
      resourceType: "weather",
      userId: user.id,
      details: { createdOrUpdatedCount: createdOrUpdated.length, deactivatedCount: deactivated.length, errors },
    },
  });

  return NextResponse.json(
    { success: true, createdOrUpdated, deactivated, errors, syncedAt: now.toISOString() },
    { status: 200 }
  );
}


