import { OfficialMemberFormPage } from "@/components/admin/pages/official-member-form-page";

export default async function EditOfficialMemberPage({
  params,
}: {
  params: Promise<{ id: string; officialId: string }>;
}) {
  const { id, officialId } = await params;
  return <OfficialMemberFormPage termId={id} officialId={officialId} />;
}
