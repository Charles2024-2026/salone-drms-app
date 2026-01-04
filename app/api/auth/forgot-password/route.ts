import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOTP } from "@/lib/auth/utils";
import { sendOTPEmail } from "@/lib/emails/sendOTP";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email: string;
    };

    if (!body?.email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: body.email.trim().toLowerCase() },
    });

    // Don't reveal if user exists or not (security best practice)
    if (user) {
      // Generate OTP
      const otp = generateOTP();
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 10); // 10 minutes expiry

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

      // Send OTP email
      await sendOTPEmail(user.email, otp, "reset");

      await prisma.auditLog.create({
        data: {
          action: "PASSWORD_RESET_REQUESTED",
          resourceType: "user",
          resourceId: user.id,
          userId: user.id,
          details: { email: user.email },
        },
      });
    }

    // Always return success (don't reveal if user exists)
    return NextResponse.json(
      { success: true, message: "If an account exists, a password reset code has been sent to your email" },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/auth/forgot-password failed:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}

