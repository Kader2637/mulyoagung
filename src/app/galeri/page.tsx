import { prisma } from "@/lib/prisma";
import { PageHero } from "@/components/layout/page-hero";
import { VillageGallery } from "@/components/home/village-gallery";

export const dynamic = "force-dynamic";

export default async function GaleriPage() {
  const [profile, gallery] = await Promise.all([
    prisma.villageProfile.findFirst({ select: { villageName: true } }),
    prisma.villageGalleryItem.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const catCount = new Set(gallery.map((g) => g.category)).size;

  return (
    <main className="flex-1">
      <PageHero
        badge="Dokumentasi Visual Desa"
        title={`Galeri Foto ${profile?.villageName ?? "Desa"}`}
        description="Potret keindahan alam, tradisi budaya, gotong royong masyarakat, pembangunan infrastruktur, dan produk UMKM lokal."
        breadcrumbLabel="Galeri Desa"
        backgroundImage="/images/umkm-bambu.jpg"
        focalClass="object-center"
        rightSlot={
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-4">
              <p className="text-2xl font-bold text-white">{gallery.length}</p>
              <p className="text-xs text-emerald-200 mt-0.5">Foto Terkurasi</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-4">
              <p className="text-2xl font-bold text-emerald-300">{catCount}</p>
              <p className="text-xs text-emerald-200 mt-0.5">Kategori Visual</p>
            </div>
          </div>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {gallery.length === 0 ? (
          <div className="rounded-3xl border border-[#E6ECE7] bg-white p-12 text-center text-sm text-[#7B887F]">
            Belum ada foto galeri yang dipublikasikan.
          </div>
        ) : (
          <VillageGallery items={gallery} />
        )}
      </section>
    </main>
  );
}
