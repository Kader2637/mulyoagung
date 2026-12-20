import Link from "next/link";
import { ArrowRight, MapPin, Users, UsersRound } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { HamletImagePreview } from "@/components/hamlets/hamlet-image-preview";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HamletsPage() {
  const hamlets = await prisma.hamlet.findMany({
    where: { isPublished: true },
    select: {
      name: true,
      slug: true,
      description: true,
      coverImageUrl: true,
      headName: true,
      location: true,
      population: true,
      householdCount: true,
      isDemoData: true,
    },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <PageHero
        badge="Wilayah Desa"
        title="Dusun di Desa"
        description="Jelajahi profil, informasi wilayah, kegiatan, dan potensi setiap dusun."
        breadcrumbLabel="Dusun"
      />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-7 px-4 py-10 sm:px-6 lg:px-8">
        {hamlets.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#C9D8CE] bg-white px-6 py-16 text-center">
            <MapPin className="mx-auto h-8 w-8 text-[#176B45]/50" />
            <p className="mt-3 font-semibold text-[#34463A]">
              Informasi dusun belum tersedia
            </p>
            <p className="mt-1 text-sm text-[#7B887F]">
              Profil dusun akan ditampilkan di halaman ini setelah diterbitkan.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#176B45]">
                  Kenali wilayah
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#1B2921]">
                  Profil setiap dusun
                </h2>
                <p className="mt-1 text-sm text-[#7B887F]">
                  Pilih dusun untuk melihat profil, kegiatan, dan informasi
                  wilayahnya.
                </p>
              </div>
              <span className="inline-flex w-fit items-center rounded-full bg-[#EAF5EF] px-3 py-1.5 text-xs font-semibold text-[#176B45]">
                {hamlets.length} dusun
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {hamlets.map((hamlet) => (
                <article
                  key={hamlet.slug}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E6ECE7] bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#176B45]/35 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45] focus-visible:ring-offset-2"
                >
                  <HamletImagePreview
                    imageUrl={hamlet.coverImageUrl}
                    title={hamlet.name}
                    description={hamlet.description}
                  >
                    <Badge
                      className={`absolute left-4 top-4 border border-white/30 shadow-sm ${
                        hamlet.isDemoData
                          ? "bg-amber-100/95 text-amber-900"
                          : "bg-white/95 text-[#176B45]"
                      }`}
                    >
                      {hamlet.isDemoData ? "Data simulasi" : "Profil dusun"}
                    </Badge>
                    <h2 className="absolute inset-x-5 bottom-4 text-2xl font-bold tracking-tight text-white drop-shadow sm:text-[1.7rem]">
                      {hamlet.name}
                    </h2>
                  </HamletImagePreview>

                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <p className="line-clamp-3 min-h-[4.5rem] text-sm leading-relaxed text-[#58665D]">
                      {hamlet.description}
                    </p>

                    {hamlet.location && (
                      <p className="flex items-start gap-2 text-xs leading-relaxed text-[#7B887F]">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#176B45]" />
                        <span className="line-clamp-2">{hamlet.location}</span>
                      </p>
                    )}

                    {!hamlet.isDemoData ? (
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-xl bg-[#F5F8F5] px-3 py-2.5">
                          <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-[#7B887F]">
                            <Users className="h-3.5 w-3.5 text-[#176B45]" />
                            Penduduk
                          </p>
                          <p className="mt-1 text-sm font-bold tabular-nums text-[#1B2921]">
                            {formatNumber(hamlet.population)}
                          </p>
                        </div>
                        <div className="rounded-xl bg-[#F5F8F5] px-3 py-2.5">
                          <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-[#7B887F]">
                            <UsersRound className="h-3.5 w-3.5 text-[#176B45]" />
                            Kepala keluarga
                          </p>
                          <p className="mt-1 text-sm font-bold tabular-nums text-[#1B2921]">
                            {formatNumber(hamlet.householdCount)} KK
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                        Informasi simulasi, belum diverifikasi.
                      </p>
                    )}

                    {hamlet.headName && !hamlet.isDemoData && (
                      <p className="text-xs text-[#7B887F]">
                        Kepala Dusun:{" "}
                        <span className="font-semibold text-[#1B2921]">
                          {hamlet.headName}
                        </span>
                      </p>
                    )}

                    <Link
                      href={`/dusun/${hamlet.slug}`}
                      className="mt-auto inline-flex items-center justify-between border-t border-[#EDF1EE] pt-3 text-sm font-semibold text-[#176B45] hover:underline"
                    >
                      Lihat profil dusun
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}
