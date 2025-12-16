import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function isSuperAdmin(role?: string) {
  return role === "SUPER_ADMIN";
}

function randomPassword(length = 12) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
  let out = "";
  for (let i = 0; i < length; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

const allowedRoles = ["SUPER_ADMIN", "ADMIN", "COORDINATOR", "RESPONDER", "USER", "VIEWER"] as const;

export async function GET() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { role?: string } | undefined;
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSuperAdmin(user?.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [users, agencies] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: { agency: { select: { id: true, name: true } } },
      take: 500,
    }),
    prisma.agency.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return NextResponse.json({ users, agencies }, { status: 200 });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const actor = session?.user as { id?: string; role?: string } | undefined;
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSuperAdmin(actor?.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = (await request.json()) as {
      email: string;
      name?: string;
      role: (typeof allowedRoles)[number];
      phone?: string;
      agencyId?: string | null;
      password?: string;
      isActive?: boolean;
    };

    if (!body?.email || !body?.role) {
      return NextResponse.json({ error: "Missing required fields (email, role)" }, { status: 400 });
    }

    if (!allowedRoles.includes(body.role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const passwordPlain = body.password?.trim() ? body.password.trim() : randomPassword(12);
    const passwordHash = await bcrypt.hash(passwordPlain, 12);

    const created = await prisma.user.create({
      data: {
        email: body.email.trim().toLowerCase(),
        password: passwordHash,
        name: body.name?.trim() || null,
        role: body.role,
        phone: body.phone?.trim() || null,
        agencyId: body.agencyId || null,
        emailVerified: true,
        phoneVerified: false,
        isActive: body.isActive ?? true,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "USER_CREATED",
        resourceType: "user",
        resourceId: created.id,
        userId: actor?.id,
        details: { role: created.role, agencyId: created.agencyId, email: created.email },
      },
    });

    // Return the generated password only if the caller didn't explicitly set one
    const generatedPassword = body.password?.trim() ? null : passwordPlain;
    return NextResponse.json({ user: created, generatedPassword }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/users failed:", error);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  const actor = session?.user as { id?: string; role?: string } | undefined;
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSuperAdmin(actor?.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = (await request.json()) as {
      id: string;
      role?: (typeof allowedRoles)[number];
      isActive?: boolean;
      agencyId?: string | null;
      phone?: string | null;
      name?: string | null;
      password?: string;
    };

    if (!body?.id) return NextResponse.json({ error: "Missing user id" }, { status: 400 });
    if (body.role && !allowedRoles.includes(body.role)) return NextResponse.json({ error: "Invalid role" }, { status: 400 });

    const data: any = {};
    if (typeof body.isActive === "boolean") data.isActive = body.isActive;
    if (typeof body.role === "string") data.role = body.role;
    if (body.agencyId !== undefined) data.agencyId = body.agencyId;
    if (body.phone !== undefined) data.phone = body.phone;
    if (body.name !== undefined) data.name = body.name;
    if (body.password?.trim()) data.password = await bcrypt.hash(body.password.trim(), 12);

    const updated = await prisma.user.update({ where: { id: body.id }, data });

    await prisma.auditLog.create({
      data: {
        action: "USER_UPDATED",
        resourceType: "user",
        resourceId: updated.id,
        userId: actor?.id,
        details: { changed: Object.keys(data) },
      },
    });

    return NextResponse.json({ user: updated }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/admin/users failed:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}


