import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { calculateAllRegionsRisk } from "@/lib/ml/riskModel";

/**
 * GET /api/analytics/risk
 * Returns risk predictions for all regions (next 24h)
 * 
 * Protected: SUPER_ADMIN, ADMIN, COORDINATOR
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as { role?: string };
    const allowedRoles = ["SUPER_ADMIN", "ADMIN", "COORDINATOR"];
    if (!user.role || !allowedRoles.includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const risks = await calculateAllRegionsRisk();

    return NextResponse.json({
      success: true,
      generatedAt: new Date().toISOString(),
      regions: risks,
    });
  } catch (error) {
    console.error("Risk calculation error:", error);
    return NextResponse.json({ error: "Failed to calculate risk" }, { status: 500 });
  }
}

