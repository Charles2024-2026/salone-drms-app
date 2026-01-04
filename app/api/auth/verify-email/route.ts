import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email: string;
      otp: string;
    };

    if (!body?.email || !body?.otp) {
      return NextResponse.json({ error: "Email and OTP are required" }, { status: 400 });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: body.email.trim().toLowerCase() },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Find valid verification token
    const token = await prisma.emailVerificationToken.findFirst({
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

    // Mark email as verified
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true },
    });

    // Delete used token
    await prisma.emailVerificationToken.delete({
      where: { id: token.id },
    });

    // Delete other tokens for this user (cleanup)
    await prisma.emailVerificationToken.deleteMany({
      where: { userId: user.id, id: { not: token.id } },
    });

    await prisma.auditLog.create({
      data: {
        action: "EMAIL_VERIFIED",
        resourceType: "user",
        resourceId: user.id,
        userId: user.id,
        details: { email: user.email },
      },
    });

    return NextResponse.json({ success: true, message: "Email verified successfully" }, { status: 200 });
  } catch (error) {
    console.error("POST /api/auth/verify-email failed:", error);
    return NextResponse.json({ error: "Failed to verify email" }, { status: 500 });
  }
}

