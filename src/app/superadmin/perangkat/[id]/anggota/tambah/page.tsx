import { OfficialMemberFormPage } from "@/components/admin/pages/official-member-form-page";

export default async function AddOfficialMemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OfficialMemberFormPage termId={id} />;
}
