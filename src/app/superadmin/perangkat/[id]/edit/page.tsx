import { OfficialTermFormPage } from "@/components/admin/pages/official-term-form-page";

export default async function EditOfficialTermPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OfficialTermFormPage termId={id} />;
}
