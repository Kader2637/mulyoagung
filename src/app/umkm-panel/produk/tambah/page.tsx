import { requireRoleFeatureSession } from "@/lib/auth";
import { UmkmProductForm } from "@/components/portal/umkm-product-form";

export default async function AddUmkmProductPage() {
  const session = await requireRoleFeatureSession("umkm-profile", ["UMKM"]);
  if (!session) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Pengelolaan produk UMKM sedang dinonaktifkan. Hubungi Super Admin.
      </div>
    );
  }

  return <UmkmProductForm product={null} />;
}
