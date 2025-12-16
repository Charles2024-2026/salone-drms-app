import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// List recent messages for a chat (?chatId=...)
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string } | undefined;
  if (!actor?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const chatId = url.searchParams.get("chatId");
  if (!chatId) return NextResponse.json({ error: "Missing chatId" }, { status: 400 });

  const isParticipant = await prisma.chatParticipant.findFirst({
    where: { chatId, userId: actor.id },
    select: { id: true },
  });
  if (!isParticipant) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const messages = await prisma.message.findMany({
    where: { chatId },
    orderBy: { createdAt: "asc" },
    take: 200,
    include: {
      sender: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({ messages }, { status: 200 });
}

// Send a message to a chat
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string } | undefined;
  if (!actor?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    chatId: string;
    content: string;
    messageType?: "TEXT" | "IMAGE" | "FILE" | "LOCATION" | "SYSTEM";
    mediaUrl?: string | null;
  };

  if (!body?.chatId || !body?.content) {
    return NextResponse.json({ error: "Missing required fields (chatId, content)" }, { status: 400 });
  }

  const participant = await prisma.chatParticipant.findFirst({
    where: { chatId: body.chatId, userId: actor.id },
    select: { id: true },
  });
  if (!participant) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const created = await prisma.message.create({
    data: {
      chatId: body.chatId,
      senderId: actor.id,
      content: body.content,
      messageType: (body.messageType || "TEXT") as any,
      mediaUrl: body.mediaUrl ?? null,
    },
    include: {
      sender: { select: { id: true, name: true } },
    },
  });

  await prisma.chat.update({
    where: { id: body.chatId },
    data: { updatedAt: new Date() },
  });

  return NextResponse.json({ message: created }, { status: 201 });
}

// Delete a message – only the sender or system/agency admins
export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!actor?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) return NextResponse.json({ error: "Missing message id" }, { status: 400 });

  const existing = await prisma.message.findUnique({
    where: { id },
    select: { id: true, chatId: true, senderId: true },
  });
  if (!existing) return NextResponse.json({ error: "Message not found" }, { status: 404 });

  const isSender = existing.senderId === actor.id;
  const isAdmin = actor.role === "SUPER_ADMIN" || actor.role === "ADMIN" || actor.role === "COORDINATOR";
  if (!isSender && !isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.message.delete({ where: { id } });

  return NextResponse.json({ success: true }, { status: 200 });
}


