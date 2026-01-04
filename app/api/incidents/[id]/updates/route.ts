import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const updates = await prisma.incidentUpdate.findMany({
      where: { incidentId: id },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, role: true } },
      },
    });

    return NextResponse.json({ updates }, { status: 200 });
  } catch (error) {
    console.error("GET /api/incidents/[id]/updates failed:", error);
    return NextResponse.json({ error: "Failed to load updates" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!actor?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      title: string;
      description: string;
      status?: string | null;
      mediaUrls?: string[];
      location?: { lat?: number; lng?: number; address?: string; region?: string } | null;
    };

    if (!body?.title || !body?.description) {
      return NextResponse.json({ error: "Missing required fields (title, description)" }, { status: 400 });
    }

    // Check if user is assigned to this incident or has permission
    const incident = await prisma.incident.findUnique({
      where: { id },
      include: {
        assignments: { where: { userId: actor.id }, select: { id: true } },
      },
    });

    if (!incident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    // Allow updates if user is assigned, or if they're ADMIN/COORDINATOR/SUPER_ADMIN
    const isAssigned = incident.assignments.length > 0;
    const hasPermission = ["SUPER_ADMIN", "ADMIN", "COORDINATOR"].includes(actor.role || "");

    if (!isAssigned && !hasPermission) {
      return NextResponse.json({ error: "Forbidden: You must be assigned to this incident" }, { status: 403 });
    }

    const updateData: any = {
      incidentId: id,
      userId: actor.id,
      title: body.title,
      description: body.description,
      mediaUrls: body.mediaUrls || [],
      location: body.location || null,
    };

    if (body.status && ["REPORTED", "VERIFYING", "ACTIVE", "CONTAINED", "RESOLVED", "CLOSED"].includes(body.status)) {
      // Only ADMIN/COORDINATOR/SUPER_ADMIN can change incident status, or assigned COORDINATOR
      if (hasPermission || actor.role === "COORDINATOR") {
        updateData.status = body.status;

        // Update the incident status
        await prisma.incident.update({
          where: { id },
          data: { status: body.status as any },
        });
      }
    }

    const created = await prisma.incidentUpdate.create({
      data: updateData,
      include: {
        user: { select: { id: true, name: true, role: true } },
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "INCIDENT_UPDATE_CREATED",
        resourceType: "incident_update",
        resourceId: created.id,
        userId: actor.id,
        details: { incidentId: id, hasStatusChange: !!body.status },
      },
    });

    return NextResponse.json({ update: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/incidents/[id]/updates failed:", error);
    return NextResponse.json({ error: "Failed to create update" }, { status: 500 });
  }
}

