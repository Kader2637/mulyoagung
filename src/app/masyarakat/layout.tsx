import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AccountPortalShell } from "@/components/portal/account-portal-shell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MasyarakatLayout({ children }: { children: React.ReactNode }) {
  const [session, profile] = await Promise.all([
    getSession(),
    prisma.villageProfile.findFirst({ select: { villageName: true } }),
  ]);
  if (!session || session.role !== "MASYARAKAT") redirect("/masuk");
  return (
    <AccountPortalShell
      session={session}
      role="MASYARAKAT"
      villageName={profile?.villageName}
    >
      {children}
    </AccountPortalShell>
  );
}
