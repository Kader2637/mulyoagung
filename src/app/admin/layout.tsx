import { redirect } from "next/navigation";
import { requireStaffSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireStaffSession();
  if (!session) {
    redirect("/masuk");
  }

  return <AdminShell session={session}>{children}</AdminShell>;
}
