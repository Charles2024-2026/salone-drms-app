import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function canManageAgencies(role?: string) {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = session.user as { role?: string } | undefined;
  if (!canManageAgencies(user?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const agencies = await prisma.agency.findMany({
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ agencies }, { status: 200 });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!canManageAgencies(actor?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      name: string;
      type: string;
      contactInfo?: string | null;
      address?: string | null;
      region?: string | null;
      logo?: string | null;
    };

    if (!body?.name || !body?.type) {
      return NextResponse.json({ error: "Missing required fields (name, type)" }, { status: 400 });
    }

    const created = await prisma.agency.create({
      data: {
        name: body.name.trim(),
        type: body.type as any,
        contactInfo: body.contactInfo ?? null,
        address: body.address ?? null,
        region: body.region ?? null,
        logo: body.logo ?? null,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: "AGENCY_CREATED",
        resourceType: "agency",
        resourceId: created.id,
        userId: actor?.id,
        details: {
          name: created.name,
          type: created.type,
          region: created.region,
        },
      },
    });

    return NextResponse.json({ agency: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/agencies failed:", error);
    return NextResponse.json({ error: "Failed to create agency" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!canManageAgencies(actor?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      id: string;
      name?: string;
      type?: string;
      contactInfo?: string | null;
      address?: string | null;
      region?: string | null;
      logo?: string | null;
    };

    if (!body?.id) {
      return NextResponse.json({ error: "Missing agency id" }, { status: 400 });
    }

    const data: any = {};
    if (typeof body.name === "string") data.name = body.name.trim();
    if (typeof body.type === "string") data.type = body.type as any;
    if (body.contactInfo !== undefined) data.contactInfo = body.contactInfo;
    if (body.address !== undefined) data.address = body.address;
    if (body.region !== undefined) data.region = body.region;
    if (body.logo !== undefined) data.logo = body.logo;

    const updated = await prisma.agency.update({
      where: { id: body.id },
      data,
    });

    await prisma.auditLog.create({
      data: {
        action: "AGENCY_UPDATED",
        resourceType: "agency",
        resourceId: updated.id,
        userId: actor?.id,
        details: { changed: Object.keys(data) },
      },
    });

    return NextResponse.json({ agency: updated }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/admin/agencies failed:", error);
    return NextResponse.json({ error: "Failed to update agency" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const actor = session.user as { id?: string; role?: string } | undefined;
  if (!canManageAgencies(actor?.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing agency id" }, { status: 400 });
    }

    // Consider soft-delete if needed; currently this is a hard delete.
    const deleted = await prisma.agency.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        action: "AGENCY_DELETED",
        resourceType: "agency",
        resourceId: deleted.id,
        userId: actor?.id,
      },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/admin/agencies failed:", error);
    return NextResponse.json({ error: "Failed to delete agency" }, { status: 500 });
  }
}


