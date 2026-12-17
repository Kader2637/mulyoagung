import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireStaffSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PetugasLayout({ children }: { children: React.ReactNode }) {
  const [session, profile] = await Promise.all([
    requireStaffSession(),
    prisma.villageProfile.findFirst({ select: { villageName: true } }),
  ]);
  if (!session || session.role !== "PETUGAS_DESA") redirect("/masuk");
  return <AdminShell session={session} basePath="/petugas" villageName={profile?.villageName}>{children}</AdminShell>;
}
