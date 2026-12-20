import { UmkmDetailPage } from "@/components/admin/pages/umkm-detail-page";

export default async function AdminUmkmDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UmkmDetailPage umkmId={id} />;
}
