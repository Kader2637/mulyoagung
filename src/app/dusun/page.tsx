import Link from "next/link";
import { ArrowRight, MapPin, Users, UsersRound } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { SafeImage } from "@/components/ui/safe-image";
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
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {hamlets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C9D8CE] bg-white p-12 text-center text-sm text-[#7B887F]">
            Informasi dusun belum tersedia.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {hamlets.map((hamlet) => (
              <article key={hamlet.slug} className="overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white shadow-sm">
                <SafeImage src={hamlet.coverImageUrl} alt={`Foto ${hamlet.name}`} fallbackLabel={hamlet.name} className="h-52 w-full" />
                <div className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-xl font-bold text-[#1B2921]">{hamlet.name}</h2>
                    <Badge className={hamlet.isDemoData ? "bg-amber-100 text-amber-800" : ""}>
                      {hamlet.isDemoData ? "Data Demo" : "Dusun"}
                    </Badge>
                  </div>
                  <p className="line-clamp-3 text-sm leading-relaxed text-[#58665D]">{hamlet.description}</p>
                  {hamlet.location && <p className="flex items-center gap-2 text-xs text-[#7B887F]"><MapPin className="h-3.5 w-3.5" />{hamlet.location}</p>}
                  {!hamlet.isDemoData && (
                    <>
                      <div className="flex flex-wrap gap-4 text-xs text-[#58665D]">
                        <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-[#176B45]" />{formatNumber(hamlet.population)} penduduk</span>
                        <span className="inline-flex items-center gap-1.5"><UsersRound className="h-3.5 w-3.5 text-[#176B45]" />{formatNumber(hamlet.householdCount)} KK</span>
                      </div>
                      {hamlet.headName && <p className="text-xs text-[#7B887F]">Kepala Dusun: <span className="font-semibold text-[#1B2921]">{hamlet.headName}</span></p>}
                    </>
                  )}
                  <Link href={`/dusun/${hamlet.slug}`} className="inline-flex items-center gap-2 pt-1 text-sm font-semibold text-[#176B45] hover:underline">
                    Lihat detail <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
