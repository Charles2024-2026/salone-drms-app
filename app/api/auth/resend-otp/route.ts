import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOTP } from "@/lib/auth/utils";
import { sendOTPEmail } from "@/lib/emails/sendOTP";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email: string;
      type: "signup" | "verify" | "reset";
    };

    if (!body?.email || !body?.type) {
      return NextResponse.json({ error: "Email and type are required" }, { status: 400 });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: body.email.trim().toLowerCase() },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Generate new OTP
    const otp = generateOTP();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10); // 10 minutes expiry

    if (body.type === "reset") {
      // Delete old password reset tokens
      await prisma.passwordResetToken.deleteMany({
        where: { userId: user.id },
      });

      // Create new password reset token
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          token: otp,
          expiresAt,
        },
      });
    } else {
      // Delete old email verification tokens
      await prisma.emailVerificationToken.deleteMany({
        where: { userId: user.id },
      });

      // Create new email verification token
      await prisma.emailVerificationToken.create({
        data: {
          userId: user.id,
          token: otp,
          expiresAt,
        },
      });
    }

    // Send OTP email
    await sendOTPEmail(user.email, otp, body.type);

    return NextResponse.json({ success: true, message: "OTP sent to your email" }, { status: 200 });
  } catch (error) {
    console.error("POST /api/auth/resend-otp failed:", error);
    return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
  }
}

