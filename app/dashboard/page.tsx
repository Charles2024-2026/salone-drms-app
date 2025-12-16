import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { roleHomePath } from "@/lib/rbac";

export default async function DashboardRootPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/dashboard");

  const user = session.user as { role?: string };
  redirect(roleHomePath(user.role));
}
