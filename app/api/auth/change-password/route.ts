import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = session.user as { id?: string } | undefined;
  if (!user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      currentPassword: string;
      newPassword: string;
    };

    if (!body?.currentPassword || !body?.newPassword) {
      return NextResponse.json({ error: "Current password and new password are required" }, { status: 400 });
    }

    // Validate password strength
    if (body.newPassword.length < 8) {
      return NextResponse.json({ error: "New password must be at least 8 characters long" }, { status: 400 });
    }

    // Get user with password
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, password: true, email: true },
    });

    if (!dbUser || !dbUser.password) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(body.currentPassword, dbUser.password);
    if (!isPasswordValid) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(body.newPassword, 12);

    // Update password
    await prisma.user.update({
      where: { id: user.id },
      data: { password: passwordHash },
    });

    await prisma.auditLog.create({
      data: {
        action: "PASSWORD_CHANGED",
        resourceType: "user",
        resourceId: user.id,
        userId: user.id,
        details: { email: dbUser.email },
      },
    });

    return NextResponse.json({ success: true, message: "Password changed successfully" }, { status: 200 });
  } catch (error) {
    console.error("POST /api/auth/change-password failed:", error);
    return NextResponse.json({ error: "Failed to change password" }, { status: 500 });
  }
}

