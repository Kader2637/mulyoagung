import { UmkmProfileEditor } from "@/components/portal/umkm-dashboard";
import { requireRoleFeatureSession } from "@/lib/auth";

export default async function UmkmProfilePage() {
  const session = await requireRoleFeatureSession("umkm-profile", ["UMKM"]);
  if (!session) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Fitur pengelolaan profil UMKM sedang dinonaktifkan. Hubungi Super Admin
        untuk mendapatkan bantuan.
      </div>
    );
  }

  return <UmkmProfileEditor />;
}
