import { MasyarakatProfile } from "@/components/portal/masyarakat-profile";
import { requireRoleFeatureSession } from "@/lib/auth";

export default async function MasyarakatProfilePage() {
  const session = await requireRoleFeatureSession("citizen-profile", ["MASYARAKAT"]);
  if (!session) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Pengelolaan profil akun sedang dinonaktifkan oleh pengelola desa.
      </div>
    );
  }

  return <MasyarakatProfile />;
}
