import { OfficialTermMembersPage } from "@/components/admin/pages/official-term-members-page";

export default async function OfficialTermMembersRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OfficialTermMembersPage termId={id} />;
}
