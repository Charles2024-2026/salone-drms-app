import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function canModerateComments(role?: string) {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "COORDINATOR";
}

// View comments for a given incident (?incidentId=...)
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const incidentId = url.searchParams.get("incidentId");

  if (!incidentId) {
    return NextResponse.json({ error: "Missing incidentId" }, { status: 400 });
  }

  const comments = await prisma.comment.findMany({
    where: { incidentId },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, role: true } },
    },
  });

  return NextResponse.json({ comments }, { status: 200 });
}

// Add a comment to an incident
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!actor?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    incidentId: string;
    text: string;
    parentId?: string | null;
  };

  if (!body?.incidentId || !body?.text) {
    return NextResponse.json({ error: "Missing required fields (incidentId, text)" }, { status: 400 });
  }

  // Basic role check: viewers cannot post comments
  if (actor.role === "VIEWER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const created = await prisma.comment.create({
    data: {
      incidentId: body.incidentId,
      userId: actor.id,
      text: body.text,
      parentId: body.parentId ?? null,
    },
    include: {
      user: { select: { id: true, name: true, role: true } },
    },
  });

  await prisma.auditLog.create({
    data: {
      action: "COMMENT_CREATED",
      resourceType: "comment",
      resourceId: created.id,
      userId: actor.id,
      details: { incidentId: body.incidentId },
    },
  });

  return NextResponse.json({ comment: created }, { status: 201 });
}

// Delete a comment (owner, or moderator roles)
export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!actor?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing comment id" }, { status: 400 });
  }

  const existing = await prisma.comment.findUnique({
    where: { id },
    select: { id: true, userId: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  }

  const isOwner = existing.userId === actor.id;
  if (!isOwner && !canModerateComments(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.comment.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      action: "COMMENT_DELETED",
      resourceType: "comment",
      resourceId: id,
      userId: actor.id,
    },
  });

  return NextResponse.json({ success: true }, { status: 200 });
}


