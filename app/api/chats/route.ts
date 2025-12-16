import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function canCreateChat(role?: string) {
  // Allow all authenticated roles except VIEWER to create chats
  return !!role && role !== "VIEWER";
}

function canAdminChat(role?: string) {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "COORDINATOR";
}

// List chats the current user participates in
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string } | undefined;
  if (!actor?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const chats = await prisma.chat.findMany({
    where: {
      participants: {
        some: { userId: actor.id },
      },
    },
    orderBy: { updatedAt: "desc" },
    include: {
      participants: {
        select: { id: true, userId: true, role: true },
      },
    },
  });

  return NextResponse.json({ chats }, { status: 200 });
}

// Create a chat and participants
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!actor?.id || !canCreateChat(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as {
    title?: string;
    type?: "DIRECT" | "GROUP" | "INCIDENT" | "AGENCY";
    incidentId?: string | null;
    participantIds?: string[]; // additional participants besides the creator
  };

  const type = body.type || "DIRECT";

  const created = await prisma.chat.create({
    data: {
      title: body.title ?? null,
      type,
      incidentId: body.incidentId ?? null,
      participants: {
        create: [
          {
            userId: actor.id,
            role: "ADMIN",
          },
          ...(body.participantIds ?? [])
            .filter((id) => id !== actor.id)
            .map((userId) => ({
              userId,
              role: "MEMBER" as const,
            })),
        ],
      },
    },
    include: {
      participants: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      action: "CHAT_CREATED",
      resourceType: "chat",
      resourceId: created.id,
      userId: actor.id,
      details: { type, incidentId: body.incidentId ?? null },
    },
  });

  return NextResponse.json({ chat: created }, { status: 201 });
}

// Delete a chat – only system/agency admins or chat admins
export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!actor?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing chat id" }, { status: 400 });
  }

  const chat = await prisma.chat.findUnique({
    where: { id },
    include: {
      participants: {
        where: { userId: actor.id },
      },
    },
  });

  if (!chat) {
    return NextResponse.json({ error: "Chat not found" }, { status: 404 });
  }

  const isChatAdmin = chat.participants.some((p) => p.role === "ADMIN");
  if (!isChatAdmin && !canAdminChat(actor.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.message.deleteMany({ where: { chatId: id } });
  await prisma.chatParticipant.deleteMany({ where: { chatId: id } });
  await prisma.chat.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      action: "CHAT_DELETED",
      resourceType: "chat",
      resourceId: id,
      userId: actor.id,
    },
  });

  return NextResponse.json({ success: true }, { status: 200 });
}


