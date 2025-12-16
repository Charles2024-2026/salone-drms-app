import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const region = url.searchParams.get("region");

    const alerts = await prisma.weatherAlert.findMany({
      where: {
        isActive: true,
        ...(region ? { affectedRegions: { has: region } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ alerts }, { status: 200 });
  } catch (error) {
    console.error("GET /api/weather/alerts failed:", error);
    return NextResponse.json({ error: "Failed to load weather alerts" }, { status: 500 });
  }
}


