import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AccountPortalShell } from "@/components/portal/account-portal-shell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function UmkmPanelLayout({ children }: { children: React.ReactNode }) {
  const [session, profile] = await Promise.all([
    getSession(),
    prisma.villageProfile.findFirst({ select: { villageName: true } }),
  ]);
  if (!session || session.role !== "UMKM") redirect("/masuk");
  const business = await prisma.umkm.findUnique({
    where: { ownerId: session.userId },
    select: { slug: true },
  });
  return (
    <AccountPortalShell
      session={session}
      role="UMKM"
      businessSlug={business?.slug}
      villageName={profile?.villageName}
    >
      {children}
    </AccountPortalShell>
  );
}
