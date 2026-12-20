import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHero } from "@/components/layout/page-hero";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { EmptyState } from "@/components/ui/empty-state";
import { VillageMapClient } from "@/components/map/village-map-client";
import { VillageTimeline } from "@/components/home/village-timeline";
import { VillageGallery } from "@/components/home/village-gallery";
import { AnimatedCounter, Reveal } from "@/components/motion/primitives";
import { Compass, Info, Mail, MapPin, Phone } from "lucide-react";

export const dynamic = "force-dynamic";
 
export default async function ProfilDesaPage() {
  const [profile, statistics, potentials, locations, boundaries, timeline, gallery] =
    await Promise.all([
      prisma.villageProfile.findFirst(),
      prisma.villageStatistic.findMany({ orderBy: { displayOrder: "asc" } }),
      prisma.villagePotential.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.villageLocation.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.villageBoundary.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.villageTimelineItem.findMany({
        orderBy: { displayOrder: "asc" },
      }),
      prisma.villageGalleryItem.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const missionLines = (profile?.mission || "")
    .split("\n")
    .map((l) => l.replace(/^\d+\.\s*/, "").trim())
    .filter(Boolean);

  const leadPotential = potentials[0];
  const restPotentials = potentials.slice(1);

  return (
    <main className="flex-1">
      {/* 1. Unified Editorial Hero */}
      <PageHero
        badge="Profil Resmi Wilayah"
        title={profile?.villageName ?? "Desa Mulyo Agung"}
        description={`${profile?.district}, ${profile?.regency}, ${profile?.province}`}
        breadcrumbLabel="Profil Desa"
        backgroundImage="/images/hero-profil.jpg"
        rightSlot={
          profile?.isDemoData ? (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-300/30 px-3.5 py-1.5 text-xs text-amber-100 backdrop-blur-sm">
              <Info className="h-3.5 w-3.5" />
              Data Demo — Dikelola Admin Desa
            </div>
          ) : undefined
        }
      />

      {/* 2. Editorial Asymmetric Introduction */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal variant="fade-up">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-[#E6ECE7] bg-white shadow-sm">
                <SafeImage
                  src="/images/umkm-bambu.jpg"
                  alt="Kehidupan warga desa"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="h-1 w-14 rounded-full bg-[#176B45]" />
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1B2921] leading-snug">
                {profile?.tagline || "Membangun Desa, Menghubungkan Masyarakat."}
              </h2>
              <p className="text-base sm:text-lg leading-relaxed text-[#7B887F]">
                {profile?.description}
              </p>

              <div className="pt-4 border-t border-[#E6ECE7] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#1B2921]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#176B45] shrink-0 mt-1" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7B887F]">
                      Alamat Kantor Desa
                    </p>
                    <p className="mt-0.5">{profile?.address}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-[#176B45]" />
                    <span>{profile?.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[#176B45]" />
                    <span>{profile?.email}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3. Statistik Demografi (Clean Typographic Row) */}
      <section className="border-y border-[#E6ECE7] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal variant="fade-up">
            {statistics.length === 0 ? (
              <EmptyState title="Statistik belum tersedia" description="Data statistik akan tampil setelah dilengkapi." />
            ) : <div className="grid grid-cols-2 gap-8 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#E6ECE7]">
              {statistics.map((s) => (
                <div key={s.id} className="pt-4 lg:pt-0 lg:pl-8 first:pl-0">
                  <p className="text-3xl sm:text-5xl font-bold tracking-tight text-[#176B45]">
                    <AnimatedCounter value={s.value} />
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#1B2921]">
                    {s.label}
                  </p>
                  {s.unit && (
                    <p className="text-xs text-[#7B887F]">{s.unit}</p>
                  )}
                </div>
              ))}
            </div>}
          </Reveal>
        </div>
      </section>

      {/* 4. Visi & Misi Editorial Split */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal variant="fade-up">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 rounded-3xl bg-[#0B1E14] text-white p-8 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
                  Visi Desa
                </span>
                <p className="text-xl sm:text-2xl font-bold leading-snug">
                  &ldquo;{profile?.vision}&rdquo;
                </p>
              </div>
              <p className="text-xs text-emerald-100/70">
                Arah kebijakan pembangunan jangka menengah {profile?.villageName}.
              </p>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-[#E6ECE7] bg-white p-8 sm:p-10 space-y-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                  Misi Pembangunan
                </span>
                <h2 className="text-2xl font-bold text-[#1B2921] mt-1">
                  Empat Pilar Penggerak Desa
                </h2>
              </div>
              {missionLines.length === 0 ? (
                <EmptyState title="Misi desa belum tersedia" description="Informasi misi akan ditampilkan setelah diisi." />
              ) : (
                <div className="divide-y divide-[#E6ECE7]">
                  {missionLines.map((line, idx) => (
                    <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                      <span className="font-mono text-sm font-bold text-[#176B45] bg-[#EAF5EF] px-2.5 py-1 rounded-lg shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <p className="text-sm sm:text-base text-[#1B2921]/85 leading-relaxed">
                        {line}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 5. Sejarah & Timeline */}
      <section className="border-y border-[#E6ECE7] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <Reveal variant="fade-up" className="lg:col-span-5 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
              Sejarah & Perkembangan
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1B2921]">
              Jejak Langkah {profile?.villageName}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#7B887F] whitespace-pre-line">
              {profile?.history}
            </p>
          </Reveal>
          <div className="lg:col-span-7">
            {timeline.length === 0 ? (
              <EmptyState title="Timeline belum tersedia" description="Riwayat perkembangan desa akan tampil setelah ditambahkan." />
            ) : <VillageTimeline items={timeline} />}
          </div>
        </div>
      </section>

      {/* 6. Potensi Desa (Asymmetric Showcase) */}
      <section id="potensi" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
        <Reveal variant="fade-up">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
              Sumber Daya & Kearifan Lokal
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1B2921] mt-1">
              Potensi Unggulan Wilayah
            </h2>
          </div>
        </Reveal>

        {potentials.length === 0 ? (
          <EmptyState title="Belum ada potensi desa" description="Informasi potensi akan tampil setelah ditambahkan." />
        ) : <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {leadPotential && (
            <Link
              href={`/potensi/${leadPotential.slug}`}
              className="group lg:col-span-5 rounded-3xl overflow-hidden border border-[#E6ECE7] bg-white flex flex-col hover:border-[#176B45]/40 transition-colors"
            >
              <SafeImage
                src={leadPotential.imageUrl || "/images/hero-village.jpg"}
                alt={leadPotential.title}
                className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-6 space-y-2 flex-1">
                <Badge>{leadPotential.category}</Badge>
                <h3 className="text-xl font-bold text-[#1B2921] group-hover:text-[#176B45]">
                  {leadPotential.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#7B887F]">
                  {leadPotential.description}
                </p>
              </div>
            </Link>
          )}

          <div className="lg:col-span-7 divide-y divide-[#E6ECE7] rounded-3xl border border-[#E6ECE7] bg-white px-6">
            {restPotentials.map((item) => (
              <Link
                key={item.id}
                href={`/potensi/${item.slug}`}
                className="group block py-5 space-y-1.5 hover:bg-[#F8FAF7]/50 -mx-2 px-2 rounded-xl transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#176B45] inline-flex items-center gap-1.5">
                    <Compass className="h-3.5 w-3.5" />
                    {item.category}
                  </span>
                  {item.location && (
                    <span className="text-xs text-[#7B887F]">{item.location}</span>
                  )}
                </div>
                <h3 className="text-base font-bold text-[#1B2921] group-hover:text-[#176B45]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#7B887F] leading-relaxed">
                  {item.description}
                </p>
              </Link>
            ))}
          </div>
        </div>}
      </section>

      {/* 7. Galeri Desa */}
      {gallery.length > 0 ? (
        <section className="border-y border-[#E6ECE7] bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1B2921]">
              Galeri Dokumentasi Desa
            </h2>
            <VillageGallery items={gallery} />
          </div>
        </section>
      ) : (
        <section className="border-y border-[#E6ECE7] bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <EmptyState title="Galeri belum tersedia" description="Foto dan dokumentasi desa akan tampil setelah ditambahkan." />
          </div>
        </section>
      )}

      {/* 8. Peta Wilayah */}
      <section id="peta" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#1B2921]">
          Peta Wilayah & Fasilitas Desa
        </h2>
        {locations.length === 0 && boundaries.length === 0 ? (
          <EmptyState title="Data peta belum tersedia" description="Lokasi dan batas wilayah akan tampil setelah diunggah." />
        ) : (
          <VillageMapClient
            locations={locations}
            boundaries={boundaries}
            center={[
              profile?.latitude ?? -6.914744,
              profile?.longitude ?? 107.717613,
            ]}
            height="480px"
          />
        )}
      </section>
    </main>
  );
}
