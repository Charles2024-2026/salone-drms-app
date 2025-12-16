import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateAllRegionPlans } from "@/lib/ml/resourcePlanning";

/**
 * GET /api/analytics/planning
 * Returns 7-day incident volume forecasts and resource recommendations for all regions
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

    const plans = await generateAllRegionPlans();

    return NextResponse.json({
      success: true,
      generatedAt: new Date().toISOString(),
      regions: plans,
    });
  } catch (error) {
    console.error("Planning calculation error:", error);
    return NextResponse.json({ error: "Failed to generate plans" }, { status: 500 });
  }
}

