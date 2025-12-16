import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function parseLimit(value: string | null, fallback: number) {
  const n = value ? Number(value) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.max(1, Math.min(200, Math.floor(n)));
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const limit = parseLimit(url.searchParams.get("limit"), 200);
    const includeResolved = url.searchParams.get("includeResolved") === "true";

    const incidents = await prisma.incident.findMany({
      where: includeResolved
        ? { status: { not: "CLOSED" } }
        : { status: { in: ["REPORTED", "VERIFYING", "ACTIVE", "CONTAINED"] } },
      select: {
        id: true,
        type: true,
        title: true,
        severity: true,
        status: true,
        location: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
      take: limit,
    });

    const payload = incidents
      .map((inc) => {
        const loc = inc.location as
          | { lat?: number; lng?: number; address?: string; region?: string; radiusKm?: number }
          | null;

        return {
          id: inc.id,
          type: inc.type,
          title: inc.title,
          severity: inc.severity,
          status: inc.status,
          location: {
            lat: loc?.lat ?? 0,
            lng: loc?.lng ?? 0,
            address: loc?.address,
            region: loc?.region,
            radiusKm: loc?.radiusKm,
          },
          createdAt: inc.createdAt.toISOString(),
          updatedAt: inc.updatedAt.toISOString(),
        };
      })
      .filter((inc) => inc.location.lat !== 0 && inc.location.lng !== 0);

    return NextResponse.json(
      { incidents: payload, generatedAt: new Date().toISOString() },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/incidents/active failed:", error);
    return NextResponse.json({ error: "Failed to load incidents" }, { status: 500 });
  }
}


