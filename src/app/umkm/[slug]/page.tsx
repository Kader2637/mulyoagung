import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/ui/safe-image";
import { EmptyState } from "@/components/ui/empty-state";
import { VillageMapClient } from "@/components/map/village-map-client";
import { formatWhatsAppLink } from "@/lib/utils";
import { ArrowLeft, MapPin, Package, Phone, Tag, User } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function UmkmDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [umkm, profile] = await Promise.all([
    prisma.umkm.findUnique({
      where: { slug },
      include: {
        category: true,
        catalogItems: {
          where: { isAvailable: true },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.villageProfile.findFirst({ select: { villageName: true } }),
  ]);
  const villageName = profile?.villageName || "Desa Mulyo Agung";

  if (!umkm) {
    notFound();
  }

  return (
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/umkm"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7B887F] hover:text-[#176B45] mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Direktori UMKM
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#E6ECE7] bg-white">
              <SafeImage
                src={umkm.imageUrl}
                alt={umkm.name}
                className="aspect-[4/3] w-full object-cover"
                fallbackLabel={umkm.name}
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-3xl border border-[#E6ECE7] bg-white p-6 sm:p-8 space-y-5">
              <Badge>{umkm.category.name}</Badge>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1B2921]">
                {umkm.name}
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-[#7B887F]">
                {umkm.description}
              </p>

              <div className="space-y-3 pt-2 border-t border-[#E6ECE7] text-sm">
                <div className="flex items-center gap-2.5 text-[#1B2921]">
                  <User className="h-4 w-4 text-[#176B45]" />
                  <span>
                    Pemilik: <strong>{umkm.ownerName}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-[#1B2921]">
                  <MapPin className="h-4 w-4 text-[#176B45]" />
                  <span>{umkm.location}</span>
                </div>
                {umkm.priceRange && (
                  <div className="flex items-center gap-2.5 text-[#1B2921]">
                    <Tag className="h-4 w-4 text-[#176B45]" />
                    <span>Kisaran Harga: {umkm.priceRange}</span>
                  </div>
                )}
                {umkm.products && (
                  <div className="flex items-start gap-2.5 text-[#1B2921]">
                    <Package className="h-4 w-4 text-[#176B45] mt-0.5 shrink-0" />
                    <span>Produk Unggulan: {umkm.products}</span>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <Button asChild size="lg" className="w-full">
                  <a
                    href={formatWhatsAppLink(
                      umkm.whatsapp,
                      `Halo ${umkm.name}, saya ingin memesan / bertanya mengenai produk Anda di ${villageName}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Phone className="h-4 w-4" />
                    Hubungi Penjual via WhatsApp
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-12">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#176B45]">
                Katalog
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#1B2921]">
                Produk tersedia
              </h2>
            </div>
            {umkm.catalogItems.length === 0 ? (
              <EmptyState title="Belum ada produk di katalog" description="Produk usaha ini akan tampil setelah ditambahkan." />
            ) : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {umkm.catalogItems.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white"
                >
                  <SafeImage
                    src={product.imageUrl}
                    alt={product.name}
                    className="aspect-[16/10] w-full object-cover"
                    fallbackLabel={product.name}
                  />
                  <div className="space-y-2 p-4">
                    <h3 className="font-bold text-[#1B2921]">{product.name}</h3>
                    <p className="line-clamp-3 text-sm leading-relaxed text-[#7B887F]">
                      {product.description}
                    </p>
                    <p className="pt-1 font-semibold text-[#176B45]">
                      {product.price === null
                        ? "Harga hubungi penjual"
                        : new Intl.NumberFormat("id-ID", {
                            style: "currency",
                            currency: "IDR",
                            maximumFractionDigits: 0,
                          }).format(product.price)}
                    </p>
                  </div>
                </article>
              ))}
            </div>}
        </section>

        {umkm.latitude && umkm.longitude && (
          <div className="mt-10 space-y-3">
            <h2 className="text-xl font-bold text-[#1B2921]">Lokasi Usaha</h2>
            <VillageMapClient
              locations={[
                {
                  id: umkm.id,
                  name: umkm.name,
                  category: "UMKM",
                  address: umkm.location,
                  description: umkm.category.name,
                  latitude: umkm.latitude,
                  longitude: umkm.longitude,
                },
              ]}
              center={[umkm.latitude, umkm.longitude]}
              zoom={16}
              height="320px"
            />
          </div>
        )}
      </main>
  );
}
