import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      reporterName,
      reporterEmail,
      reporterPhone,
      incidentType,
      severity,
      region,
      location,
      coords,
      title,
      description,
      casualties,
    } = body;

    // Validate required fields
    if (!incidentType || !severity || !region || !title || !description) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Find or create a public reporter user
    let reporter = await prisma.user.findFirst({
      where: {
        email: reporterEmail || "anonymous@public.sl",
        role: "USER",
      },
    });

    if (!reporter) {
      // Find the "General Public" agency
      let publicAgency = await prisma.agency.findFirst({
        where: { name: "General Public" },
      });

      if (!publicAgency) {
        publicAgency = await prisma.agency.create({
          data: {
            name: "General Public",
            type: "VOLUNTEER",
            contactInfo: "N/A",
            region: "Nationwide",
          },
        });
      }

      reporter = await prisma.user.create({
        data: {
          email: reporterEmail || `anonymous-${Date.now()}@public.sl`,
          name: reporterName || "Anonymous Reporter",
          phone: reporterPhone || null,
          role: "USER",
          agencyId: publicAgency.id,
          emailVerified: false,
          phoneVerified: false,
          isActive: true,
        },
      });
    }

    const lat = typeof coords?.lat === "number" ? coords.lat : 0;
    const lng = typeof coords?.lng === "number" ? coords.lng : 0;
    const radiusKm = typeof coords?.radiusKm === "number" ? coords.radiusKm : undefined;

    // Create the incident
    const incident = await prisma.incident.create({
      data: {
        type: incidentType,
        title,
        description,
        location: {
          lat,
          lng,
          address: location || region,
          region,
          ...(radiusKm ? { radiusKm } : {}),
        },
        severity,
        status: "REPORTED",
        affectedAreas: location ? [location] : [region],
        casualties: casualties
          ? {
              injured: parseInt(casualties.injured) || 0,
              deceased: parseInt(casualties.deceased) || 0,
              missing: parseInt(casualties.missing) || 0,
            }
          : null,
        reporterId: reporter.id,
      },
    });

    // Create an audit log entry
    await prisma.auditLog.create({
      data: {
        action: "PUBLIC_INCIDENT_REPORTED",
        resourceType: "incident",
        resourceId: incident.id,
        userId: reporter.id,
        details: {
          incidentType,
          severity,
          region,
          reporterProvided: !!reporterEmail,
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Incident reported successfully",
        incidentId: incident.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating public incident report:", error);
    return NextResponse.json(
      { error: "Failed to create incident report" },
      { status: 500 }
    );
  }
}

