import { prisma } from "@/lib/prisma";
import { PageHero } from "@/components/layout/page-hero";
import { PotentialsExplorer } from "@/components/potentials/potentials-explorer";

export const dynamic = "force-dynamic";

export default async function PotensiPage() {
  const [profile, potentials] = await Promise.all([
    prisma.villageProfile.findFirst({ select: { villageName: true } }),
    prisma.villagePotential.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const categoriesCount = new Set(potentials.map((p) => p.category)).size;

  return (
    <main className="flex-1">
      <PageHero
        badge="Sumber Daya & Kekayaan Lokal"
        title={`Potensi Unggulan ${profile?.villageName ?? "Desa"}`}
        description="Jelajahi sektor pertanian, destinasi wisata alam, produk lokal, budaya tradisional, hingga sentra kerajinan masyarakat desa."
        breadcrumbLabel="Potensi Desa"
        backgroundImage="/images/hero-potensi.jpg"
        focalClass="object-center"
        rightSlot={
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-4">
              <p className="text-2xl font-bold text-white">{potentials.length}</p>
              <p className="text-xs text-emerald-200 mt-0.5">Potensi Terdata</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-4">
              <p className="text-2xl font-bold text-emerald-300">{categoriesCount}</p>
              <p className="text-xs text-emerald-200 mt-0.5">Sektor Unggulan</p>
            </div>
          </div>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <PotentialsExplorer potentials={potentials} />
      </section>
    </main>
  );
}
