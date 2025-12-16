import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function canAdminNotifications(role?: string) {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

// List notifications for the current user (or any user if SUPER_ADMIN/ADMIN passes ?userId=)
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  const url = new URL(request.url);
  const requestedUserId = url.searchParams.get("userId");

  const userId = requestedUserId && canAdminNotifications(actor?.role) ? requestedUserId : actor?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const notifications = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ notifications }, { status: 200 });
}

// Mark notifications as read
export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  const body = (await request.json().catch(() => ({}))) as { id?: string; all?: boolean; userId?: string };

  const targetUserId = body.userId && canAdminNotifications(actor?.role) ? body.userId : actor?.id;
  if (!targetUserId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (body.all) {
    await prisma.notification.updateMany({
      where: { userId: targetUserId, isRead: false },
      data: { isRead: true },
    });
    return NextResponse.json({ success: true }, { status: 200 });
  }

  if (!body.id) {
    return NextResponse.json({ error: "Missing notification id" }, { status: 400 });
  }

  await prisma.notification.updateMany({
    where: { id: body.id, userId: targetUserId },
    data: { isRead: true },
  });

  return NextResponse.json({ success: true }, { status: 200 });
}

// Delete a notification (own, or any if SUPER_ADMIN/ADMIN and userId matches)
export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const userIdParam = url.searchParams.get("userId");

  if (!id) {
    return NextResponse.json({ error: "Missing notification id" }, { status: 400 });
  }

  const targetUserId = userIdParam && canAdminNotifications(actor?.role) ? userIdParam : actor?.id;
  if (!targetUserId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.notification.deleteMany({
    where: { id, userId: targetUserId },
  });

  return NextResponse.json({ success: true }, { status: 200 });
}


