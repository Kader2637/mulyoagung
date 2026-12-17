import { redirect } from "next/navigation";
import { requireSuperAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, profile] = await Promise.all([
    requireSuperAdminSession(),
    prisma.villageProfile.findFirst({ select: { villageName: true } }),
  ]);
  if (!session) {
    redirect("/masuk");
  }

  return <AdminShell session={session} villageName={profile?.villageName}>{children}</AdminShell>;
}
