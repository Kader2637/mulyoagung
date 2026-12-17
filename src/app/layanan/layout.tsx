import { redirect } from "next/navigation";
import { AccountPortalShell } from "@/components/portal/account-portal-shell";
import { getSession, requireRoleFeatureSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function LayananLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/masuk?next=%2Flayanan");

  if (session.role !== "MASYARAKAT") {
    const destinations: Record<string, string> = {
      SUPERADMIN: "/superadmin",
      ADMIN_DESA: "/superadmin",
      PETUGAS_DESA: "/petugas",
      UMKM: "/umkm-panel",
    };
    redirect(destinations[session.role] || "/masuk");
  }

  const profile = await prisma.villageProfile.findFirst({
    select: { villageName: true },
  });
  const serviceAccess = await requireRoleFeatureSession(
    "citizen-services",
    ["MASYARAKAT"]
  );

  return (
    <AccountPortalShell
      session={session}
      role="MASYARAKAT"
      villageName={profile?.villageName}
    >
      {serviceAccess ? (
        children
      ) : (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm leading-relaxed text-amber-900">
          Layanan surat sedang dinonaktifkan untuk akun Masyarakat. Silakan
          hubungi pengelola desa jika Anda memerlukan layanan ini.
        </div>
      )}
    </AccountPortalShell>
  );
}
