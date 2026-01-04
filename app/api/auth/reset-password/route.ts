import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email: string;
      otp: string;
      newPassword: string;
    };

    if (!body?.email || !body?.otp || !body?.newPassword) {
      return NextResponse.json({ error: "Email, OTP, and new password are required" }, { status: 400 });
    }

    // Validate password strength
    if (body.newPassword.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters long" }, { status: 400 });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: body.email.trim().toLowerCase() },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Find valid password reset token
    const token = await prisma.passwordResetToken.findFirst({
      where: {
        userId: user.id,
        token: body.otp.trim(),
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!token) {
      return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(body.newPassword, 12);

    // Update password
    await prisma.user.update({
      where: { id: user.id },
      data: { password: passwordHash },
    });

    // Delete used token
    await prisma.passwordResetToken.delete({
      where: { id: token.id },
    });

    // Delete other tokens for this user (cleanup)
    await prisma.passwordResetToken.deleteMany({
      where: { userId: user.id, id: { not: token.id } },
    });

    await prisma.auditLog.create({
      data: {
        action: "PASSWORD_RESET",
        resourceType: "user",
        resourceId: user.id,
        userId: user.id,
        details: { email: user.email },
      },
    });

    return NextResponse.json({ success: true, message: "Password reset successfully" }, { status: 200 });
  } catch (error) {
    console.error("POST /api/auth/reset-password failed:", error);
    return NextResponse.json({ error: "Failed to reset password" }, { status: 500 });
  }
}

