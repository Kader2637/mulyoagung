import { redirect } from "next/navigation";
import { getSession, requireRoleFeatureSession } from "@/lib/auth";
import { MasyarakatDashboard } from "@/components/portal/masyarakat-dashboard";

export default async function MasyarakatDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "MASYARAKAT") redirect("/masuk");
  const dashboardAccess = await requireRoleFeatureSession(
    "dashboard",
    ["MASYARAKAT"]
  );
  if (!dashboardAccess) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Dashboard Masyarakat sedang dinonaktifkan. Hubungi pengelola desa untuk
        mendapatkan bantuan.
      </div>
    );
  }
  return <MasyarakatDashboard session={session} />;
}
