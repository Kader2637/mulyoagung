import HamletDetailPage from "@/components/admin/pages/hamlet-detail-page";

export default async function SuperAdminHamletDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <HamletDetailPage hamletId={id} basePath="/superadmin" />;
}
