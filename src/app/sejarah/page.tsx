import { FileCheck2, Landmark } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { HistoryExplorer } from "@/components/history/history-explorer";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const [categories, profile] = await Promise.all([
    prisma.historyCategory.findMany({
    where: { isPublished: true },
    include: {
      entries: {
        where: { isPublished: true },
        select: {
          id: true,
          title: true,
          slug: true,
          year: true,
          description: true,
          imageUrl: true,
          evidenceUrl: true,
          evidenceDescription: true,
          isDemoData: true,
        },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      },
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    }),
    prisma.villageProfile.findFirst({ select: { villageName: true } }),
  ]);
  const villageName = profile?.villageName || "Desa Mulyo Agung";
  const villageShortName = villageName.replace(/^Desa\s+/i, "");
  const storyCount = categories.reduce(
    (total, category) => total + category.entries.length,
    0
  );
  const evidenceCount = categories.reduce(
    (total, category) =>
      total + category.entries.filter((entry) => entry.evidenceUrl).length,
    0
  );

  return (
    <main className="flex-1">
      <PageHero
        badge="Arsip & Cerita Desa"
        title={`Menelusuri Jejak ${villageShortName}`}
        description="Kisah desa, dokumentasi, dan penemuan tersusun dalam satu arsip yang bisa dijelajahi. Gunakan pencarian dan kategori untuk menemukan cerita."
        breadcrumbLabel="Semua Sejarah"
        backgroundImage="/images/hero-profil.jpg"
        rightSlot={
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
              <Landmark className="mb-2 h-4 w-4 text-emerald-300" />
              <p className="text-2xl font-bold text-white">{categories.length}</p>
              <p className="text-xs text-emerald-100/80">Kategori arsip</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
              <FileCheck2 className="mb-2 h-4 w-4 text-emerald-300" />
              <p className="text-2xl font-bold text-white">{storyCount}</p>
              <p className="text-xs text-emerald-100/80">Cerita tersedia</p>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/15 bg-black/20 px-4 py-3 backdrop-blur-md">
              <p className="text-xs text-white/85">
                <span className="font-semibold text-emerald-200">
                  {evidenceCount} bukti terlampir
                </span>{" "}
                — konten demo diberi penanda agar tidak tertukar dengan sejarah
                terverifikasi.
              </p>
            </div>
          </div>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <HistoryExplorer categories={categories} />
      </section>
    </main>
  );
}
