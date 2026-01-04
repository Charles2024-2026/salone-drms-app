import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET: List all assignments for an incident
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const assignments = await prisma.incidentAssignment.findMany({
      where: { incidentId: id },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
      },
      orderBy: { assignedAt: "desc" },
    });

    return NextResponse.json({ assignments }, { status: 200 });
  } catch (error) {
    console.error("GET /api/incidents/[id]/assignments failed:", error);
    return NextResponse.json({ error: "Failed to fetch assignments" }, { status: 500 });
  }
}

// POST: Assign a responder to an incident
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!actor?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Only COORDINATOR, ADMIN, SUPER_ADMIN can assign responders
  const allowedRoles = ["COORDINATOR", "ADMIN", "SUPER_ADMIN"];
  if (!actor.role || !allowedRoles.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden: Only coordinators and admins can assign responders" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      userId: string;
      role: string;
    };

    if (!body?.userId || !body?.role) {
      return NextResponse.json({ error: "Missing required fields (userId, role)" }, { status: 400 });
    }

    // Validate assignment role
    const validRoles = ["LEAD", "MEDICAL", "LOGISTICS", "COMMUNICATION", "SEARCH_RESCUE"];
    if (!validRoles.includes(body.role)) {
      return NextResponse.json({ error: "Invalid assignment role" }, { status: 400 });
    }

    // Check if incident exists
    const incident = await prisma.incident.findUnique({
      where: { id },
    });

    if (!incident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    // Check if user exists and is a responder
    const user = await prisma.user.findUnique({
      where: { id: body.userId },
      select: { id: true, role: true, name: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.role !== "RESPONDER") {
      return NextResponse.json({ error: "User must be a responder to be assigned" }, { status: 400 });
    }

    // Check if assignment already exists
    const existingAssignment = await prisma.incidentAssignment.findUnique({
      where: {
        incidentId_userId: {
          incidentId: id,
          userId: body.userId,
        },
      },
    });

    if (existingAssignment) {
      return NextResponse.json({ error: "User is already assigned to this incident" }, { status: 400 });
    }

    // Create assignment
    const assignment = await prisma.incidentAssignment.create({
      data: {
        incidentId: id,
        userId: body.userId,
        role: body.role as any,
      },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: "RESPONDER_ASSIGNED",
        resourceType: "incident_assignment",
        resourceId: assignment.id,
        userId: actor.id,
        details: {
          incidentId: id,
          assignedUserId: body.userId,
          assignmentRole: body.role,
        },
      },
    });

    return NextResponse.json({ assignment }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/incidents/[id]/assignments failed:", error);
    if (error.code === "P2002") {
      return NextResponse.json({ error: "User is already assigned to this incident" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to assign responder" }, { status: 500 });
  }
}

// DELETE: Remove an assignment
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!actor?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Only COORDINATOR, ADMIN, SUPER_ADMIN can remove assignments
  const allowedRoles = ["COORDINATOR", "ADMIN", "SUPER_ADMIN"];
  if (!actor.role || !allowedRoles.includes(actor.role)) {
    return NextResponse.json({ error: "Forbidden: Only coordinators and admins can remove assignments" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      assignmentId: string;
    };

    if (!body?.assignmentId) {
      return NextResponse.json({ error: "Missing required field (assignmentId)" }, { status: 400 });
    }

    // Check if assignment exists and belongs to this incident
    const assignment = await prisma.incidentAssignment.findUnique({
      where: { id: body.assignmentId },
    });

    if (!assignment) {
      return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    }

    if (assignment.incidentId !== id) {
      return NextResponse.json({ error: "Assignment does not belong to this incident" }, { status: 400 });
    }

    // Delete assignment
    await prisma.incidentAssignment.delete({
      where: { id: body.assignmentId },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: "RESPONDER_UNASSIGNED",
        resourceType: "incident_assignment",
        resourceId: body.assignmentId,
        userId: actor.id,
        details: {
          incidentId: id,
          assignedUserId: assignment.userId,
        },
      },
    });

    return NextResponse.json({ success: true, message: "Assignment removed" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/incidents/[id]/assignments failed:", error);
    return NextResponse.json({ error: "Failed to remove assignment" }, { status: 500 });
  }
}

