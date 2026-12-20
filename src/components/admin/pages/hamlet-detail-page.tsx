import { HamletManager } from "@/components/admin/hamlet-manager";

export default function AdminHamletDetailPage({
  hamletId,
  basePath,
}: {
  hamletId: string;
  basePath: "/superadmin";
}) {
  return <HamletManager hamletId={hamletId} basePath={basePath} />;
}
