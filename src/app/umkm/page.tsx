import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHero } from "@/components/layout/page-hero";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/ui/safe-image";
import { UmkmExplorer } from "@/components/umkm/umkm-explorer";
import { formatWhatsAppLink } from "@/lib/utils";
import { ArrowRight, MapPin, Phone, Tag } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function UmkmPage() {
  const [umkms, categories, profile] = await Promise.all([
    prisma.umkm.findMany({
      where: { isActive: true },
      include: {
        category: true,
        catalogItems: {
          where: { isAvailable: true },
          orderBy: { createdAt: "desc" },
          take: 3,
        },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    }),
    prisma.umkmCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.villageProfile.findFirst({ select: { villageName: true } }),
  ]);
  const villageName = profile?.villageName || "Desa Mulyo Agung";

  const spotlight = umkms.find((u) => u.isFeatured) || umkms[0];

  return (
    <main className="flex-1">
      <PageHero
        badge="Marketplace Ekonomi Lokal"
        title="Produk & Karya Unggulan Warga"
        description="Temukan kopi lereng, kerajinan bambu, kuliner tradisional, dan produk kreatif langsung dari pelaku UMKM desa."
        breadcrumbLabel="UMKM"
        backgroundImage="/images/umkm-kopi.jpg"
        rightSlot={
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-4">
              <p className="text-2xl font-bold text-white">{umkms.length}</p>
              <p className="text-xs text-emerald-200 mt-0.5">UMKM Terdaftar</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-4">
              <p className="text-2xl font-bold text-emerald-300">{categories.length}</p>
              <p className="text-xs text-emerald-200 mt-0.5">Kategori Usaha</p>
            </div>
          </div>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        {spotlight && (
          <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-[#E6ECE7] bg-white shadow-sm">
            <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto overflow-hidden bg-[#EAF5EF]">
              <SafeImage
                src={spotlight.imageUrl}
                alt={spotlight.name}
                className="h-full w-full object-cover"
                fallbackLabel={spotlight.name}
              />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="success">UMKM Unggulan</Badge>
                <Badge>{spotlight.category.name}</Badge>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1B2921]">
                {spotlight.name}
              </h2>
              <p className="text-sm sm:text-base text-[#7B887F] leading-relaxed">
                {spotlight.description}
              </p>

              <div className="flex flex-wrap gap-4 text-xs text-[#1B2921]/80 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#176B45]" />
                  {spotlight.location}
                </span>
                {spotlight.priceRange && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#176B45]">
                    <Tag className="h-3.5 w-3.5" />
                    {spotlight.priceRange}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild className="rounded-full">
                  <a
                    href={formatWhatsAppLink(
                      spotlight.whatsapp,
                      `Halo ${spotlight.name}, saya tertarik dengan produk Anda di ${villageName}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Phone className="h-4 w-4" />
                    Hubungi Penjual
                  </a>
                </Button>
                <Button asChild variant="outline" className="rounded-full">
                  <Link href={`/umkm/${spotlight.slug}`}>
                    Detail Usaha
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}

        <UmkmExplorer umkms={umkms} categories={categories} villageName={villageName} />
      </section>
    </main>
  );
}
