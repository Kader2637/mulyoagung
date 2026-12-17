import { notFound } from "next/navigation";
import { UmkmProductForm } from "@/components/portal/umkm-product-form";
import { requireRoleFeatureSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EditUmkmProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRoleFeatureSession("umkm-profile", ["UMKM"]);
  if (!session) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Pengelolaan produk UMKM sedang dinonaktifkan. Hubungi Super Admin.
      </div>
    );
  }

  const { id } = await params;
  const product = await prisma.umkmProduct.findFirst({
    where: { id, umkm: { ownerId: session.userId } },
    select: {
      id: true,
      name: true,
      description: true,
      price: true,
      imageUrl: true,
      isAvailable: true,
    },
  });
  if (!product) notFound();

  return <UmkmProductForm product={product} />;
}
