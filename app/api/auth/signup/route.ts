import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { generateOTP } from "@/lib/auth/utils";
import { sendOTPEmail } from "@/lib/emails/sendOTP";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email: string;
      password: string;
      name: string;
      phone?: string;
    };

    if (!body?.email || !body?.password || !body?.name) {
      return NextResponse.json({ error: "Email, password, and name are required" }, { status: 400 });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email.trim())) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }

    // Validate password strength (minimum 8 characters)
    if (body.password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters long" }, { status: 400 });
    }

    // Validate name
    if (!body.name.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email.trim().toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 409 });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(body.password, 12);

    // Create user with USER role (default role in schema, but explicitly set)
    const created = await prisma.user.create({
      data: {
        email: body.email.trim().toLowerCase(),
        password: passwordHash,
        name: body.name.trim(),
        phone: body.phone?.trim() || null,
        role: "USER", // Only USER role can sign up
        emailVerified: false,
        phoneVerified: false,
        isActive: true,
      },
    });

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10); // 10 minutes expiry

    // Create email verification token
    await prisma.emailVerificationToken.create({
      data: {
        userId: created.id,
        token: otp,
        expiresAt,
      },
    });

    // Send OTP email
    await sendOTPEmail(created.email, otp, "signup");

    // Create audit log
    await prisma.auditLog.create({
      data: {
        action: "USER_SIGNED_UP",
        resourceType: "user",
        resourceId: created.id,
        userId: created.id,
        details: { email: created.email, role: created.role },
      },
    });

    // Return success (don't return password hash)
    return NextResponse.json(
      {
        success: true,
        message: "Account created. Please check your email for verification code.",
        userId: created.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/auth/signup failed:", error);
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
  }
}
