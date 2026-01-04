import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET: List all responders
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = session.user as { role?: string } | undefined;
  
  // Only COORDINATOR, ADMIN, SUPER_ADMIN can view responders
  const allowedRoles = ["COORDINATOR", "ADMIN", "SUPER_ADMIN"];
  if (!user?.role || !allowedRoles.includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const responders = await prisma.user.findMany({
      where: { role: "RESPONDER" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        agency: { select: { id: true, name: true } },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ responders }, { status: 200 });
  } catch (error) {
    console.error("GET /api/responders failed:", error);
    return NextResponse.json({ error: "Failed to fetch responders" }, { status: 500 });
  }
}

