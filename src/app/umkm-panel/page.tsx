import { redirect } from "next/navigation";
import { getSession, requireRoleFeatureSession } from "@/lib/auth";
import { UmkmDashboard } from "@/components/portal/umkm-dashboard";

export default async function UmkmDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "UMKM") redirect("/masuk");
  const dashboardAccess = await requireRoleFeatureSession("dashboard", ["UMKM"]);
  if (!dashboardAccess) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Dashboard UMKM sedang dinonaktifkan. Hubungi Super Admin untuk
        mendapatkan bantuan.
      </div>
    );
  }
  return <UmkmDashboard session={session} />;
}
