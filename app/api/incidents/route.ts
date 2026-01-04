import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = session.user as { id?: string; role?: string; agency?: string } | undefined;
  if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Only RESPONDER, COORDINATOR, ADMIN, and SUPER_ADMIN can create incidents
  const allowedRoles = ["RESPONDER", "COORDINATOR", "ADMIN", "SUPER_ADMIN"];
  if (!user.role || !allowedRoles.includes(user.role)) {
    return NextResponse.json({ error: "Forbidden: Only responders, coordinators, and admins can create incidents" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      type: string;
      title: string;
      description: string;
      severity: string;
      location?: { lat?: number; lng?: number; address?: string; region?: string };
      affectedAreas?: string[];
      casualties?: { injured?: number; deceased?: number; missing?: number };
    };

    // Validate required fields
    if (!body.type || !body.title || !body.description || !body.severity) {
      return NextResponse.json({ error: "Missing required fields (type, title, description, severity)" }, { status: 400 });
    }

    // Validate incident type
    const validTypes = ["FLOOD", "LANDSLIDE", "FIRE", "EARTHQUAKE", "STORM", "DROUGHT", "EPIDEMIC", "INDUSTRIAL_ACCIDENT", "TRANSPORT_ACCIDENT", "OTHER"];
    if (!validTypes.includes(body.type)) {
      return NextResponse.json({ error: "Invalid incident type" }, { status: 400 });
    }

    // Validate severity
    const validSeverities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
    if (!validSeverities.includes(body.severity)) {
      return NextResponse.json({ error: "Invalid severity level" }, { status: 400 });
    }

    // Get user's agency ID if available
    const userRecord = await prisma.user.findUnique({
      where: { id: user.id },
      select: { agencyId: true },
    });

    const locationData = body.location || {
      lat: 0,
      lng: 0,
      address: "",
      region: "",
    };

    // Create the incident
    const incident = await prisma.incident.create({
      data: {
        type: body.type,
        title: body.title.trim(),
        description: body.description.trim(),
        severity: body.severity,
        status: "REPORTED",
        location: locationData,
        affectedAreas: body.affectedAreas || [],
        casualties: body.casualties || null,
        reporterId: user.id,
        agencyId: userRecord?.agencyId || null,
      },
      include: {
        reporter: { select: { name: true, email: true } },
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: "INCIDENT_CREATED",
        resourceType: "incident",
        resourceId: incident.id,
        userId: user.id,
        details: {
          type: body.type,
          severity: body.severity,
          region: locationData.region,
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Incident logged successfully",
        incident: {
          id: incident.id,
          title: incident.title,
          type: incident.type,
          severity: incident.severity,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/incidents failed:", error);
    return NextResponse.json({ error: "Failed to create incident" }, { status: 500 });
  }
}

