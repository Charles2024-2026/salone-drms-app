import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { dispatchAlert } from "@/lib/alerts/dispatch";

function isAllowedSender(role?: string) {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "COORDINATOR";
}

function canDeleteAlert(role?: string) {
  // Only high-privilege roles can delete alerts
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const alerts = await prisma.alert.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      sender: { select: { name: true, email: true } },
      incident: { select: { id: true, title: true } },
    },
  });

  return NextResponse.json({ alerts }, { status: 200 });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = session.user as { id?: string; role?: string };
  if (!user?.id || !isAllowedSender(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      type: string;
      priority: string;
      title: string;
      message: string;
      incidentId?: string | null;
      channels?: { inApp?: boolean; email?: boolean; sms?: boolean };
      audience?: { userIds?: string[]; roles?: string[]; agencyIds?: string[]; regions?: string[] };
    };

    if (!body?.type || !body?.priority || !body?.title || !body?.message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const channels = {
      inApp: body.channels?.inApp ?? true,
      email: body.channels?.email ?? false,
      sms: body.channels?.sms ?? false,
    };

    // Default audience: all active users
    const audience = body.audience ?? {};

    const result = await dispatchAlert({
      senderId: user.id,
      type: body.type,
      priority: body.priority,
      title: body.title,
      message: body.message,
      incidentId: body.incidentId ?? null,
      channels,
      audience,
    });

    await prisma.auditLog.create({
      data: {
        action: "ALERT_SENT",
        resourceType: "alert",
        resourceId: result.alertId,
        userId: user.id,
        details: {
          channels,
          audience,
          recipientCount: result.recipientCount,
          channelStatus: result.channelStatus,
          errors: result.errors,
        },
      },
    });

    return NextResponse.json({ success: true, ...result }, { status: 201 });
  } catch (error) {
    console.error("POST /api/alerts failed:", error);
    return NextResponse.json({ error: "Failed to send alert" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!canDeleteAlert(actor?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing alert id" }, { status: 400 });
    }

    const existing = await prisma.alert.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Alert not found" }, { status: 404 });
    }

    await prisma.notification.deleteMany({ where: { alertId: id } });
    await prisma.alert.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        action: "ALERT_DELETED",
        resourceType: "alert",
        resourceId: id,
        userId: actor?.id,
      },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/alerts failed:", error);
    return NextResponse.json({ error: "Failed to delete alert" }, { status: 500 });
  }
}

