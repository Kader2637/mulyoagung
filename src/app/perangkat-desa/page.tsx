import { FileCheck2, UsersRound } from "lucide-react";
import { LeadershipExplorer } from "@/components/officials/leadership-explorer";
import { PageHero } from "@/components/layout/page-hero";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PerangkatDesaPage() {
  const [profile, terms] = await Promise.all([
    prisma.villageProfile.findFirst({
      select: { villageName: true, district: true, regency: true },
    }),
    prisma.villageOfficerTerm.findMany({
      include: {
        officials: {
          select: {
            id: true,
            name: true,
            position: true,
            description: true,
            imageUrl: true,
            evidenceUrl: true,
            evidenceDescription: true,
            isVillageHead: true,
          },
          orderBy: [{ displayOrder: "asc" }, { position: "asc" }],
        },
      },
      orderBy: [{ isCurrent: "desc" }, { displayOrder: "asc" }, { startYear: "desc" }],
    }),
  ]);
  const currentTerm = terms.find((term) => term.isCurrent);
  const currentHead = currentTerm?.officials.find((official) => official.isVillageHead);
  const villageName = profile?.villageName || "Desa Mulyo Agung";
  const villageShortName = villageName.replace(/^Desa\s+/i, "");
  const location = [profile?.district, profile?.regency].filter(Boolean).join(" · ");

  return (
    <main className="flex-1">
      <PageHero
        badge="Pemerintahan Desa"
        title={`Perangkat Desa ${villageShortName}`}
        description={
          location
            ? `Kenali kepala desa dan perangkat pemerintahan ${villageName} berdasarkan periode jabatan. ${location}.`
            : `Kenali kepala desa dan perangkat pemerintahan ${villageName} berdasarkan periode jabatan.`
        }
        breadcrumbLabel="Perangkat Desa"
        backgroundImage="/images/hero-profil.jpg"
        rightSlot={
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
              <UsersRound className="mb-2 h-4 w-4 text-emerald-300" />
              <p className="text-2xl font-bold text-white">{terms.length}</p>
              <p className="text-xs text-emerald-100/80">Periode tersimpan</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
              <FileCheck2 className="mb-2 h-4 w-4 text-emerald-300" />
              <p className="text-2xl font-bold text-white">
                {currentTerm?.officials.length || 0}
              </p>
              <p className="text-xs text-emerald-100/80">Jabatan periode aktif</p>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/15 bg-black/20 px-4 py-3 backdrop-blur-md">
              <p className="text-xs text-white/85">
                Kepala desa saat ini:{" "}
                <span className="font-semibold text-emerald-200">
                  {currentHead?.name || "Belum dicatat"}
                </span>
                {currentTerm?.isDemoData && " · data demo"}
              </p>
            </div>
          </div>
        }
      />
      <section className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <LeadershipExplorer terms={terms} villageName={villageName} />
      </section>
    </main>
  );
}
