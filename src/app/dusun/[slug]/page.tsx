import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, MapPin, Ruler, Users, UsersRound } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { SafeImage } from "@/components/ui/safe-image";
import { EmptyState } from "@/components/ui/empty-state";
import { prisma } from "@/lib/prisma";
import { formatDate, formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HamletDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);
  const hamletIdentity = await prisma.hamlet.findFirst({
    where: { slug, isPublished: true },
    select: { id: true, isDemoData: true },
  });
  if (!hamletIdentity) notFound();

  const hamlet = await prisma.hamlet.findUnique({
    where: { id: hamletIdentity.id },
    include: {
      statistics: {
        where: hamletIdentity.isDemoData ? {} : { isDemoData: false },
        orderBy: { displayOrder: "asc" },
      },
      gallery: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      },
      news: { where: { isPublished: true }, orderBy: { publishedAt: "desc" }, take: 6 },
      potentials: { where: { isPublished: true }, orderBy: { createdAt: "desc" }, take: 6 },
      agendas: {
        where: {
          eventDate: { gte: startOfToday },
          isPublished: true,
        },
        orderBy: { eventDate: "asc" },
        take: 6,
      },
    },
  });
  if (!hamlet) notFound();

  const keyStats = [
        { label: "Penduduk", value: formatNumber(hamlet.population), unit: "jiwa", icon: Users },
        { label: "Kepala Keluarga", value: formatNumber(hamlet.householdCount), unit: "KK", icon: UsersRound },
        ...(hamlet.areaHectares === null ? [] : [{ label: "Luas Wilayah", value: formatNumber(hamlet.areaHectares), unit: "hektare", icon: Ruler }]),
      ];

  return (
    <>
      <PageHero
        badge={hamlet.isDemoData ? "DATA DEMO • BELUM DIVERIFIKASI" : "Profil Dusun"}
        title={hamlet.name}
        description={hamlet.description}
        breadcrumbLabel={hamlet.name}
        backgroundImage={hamlet.coverImageUrl || "/images/hero-profil.jpg"}
      />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {hamlet.isDemoData && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900">
            Ini adalah data contoh untuk demonstrasi. Informasi berikut bukan data faktual desa dan belum diverifikasi.
          </div>
        )}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {keyStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="rounded-2xl border border-[#E6ECE7] bg-white p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#7B887F]"><Icon className="h-4 w-4 text-[#176B45]" />{stat.label}</div>
                <p className="mt-2 text-2xl font-bold text-[#1B2921]">{stat.value} <span className="text-sm font-medium text-[#7B887F]">{stat.unit}</span></p>
              </div>
            );
          })}
          {hamlet.headName && (
            <div className="rounded-2xl border border-[#E6ECE7] bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Kepala Dusun{hamlet.isDemoData ? " (Contoh)" : ""}</p>
              <p className="mt-2 text-lg font-bold text-[#1B2921]">{hamlet.headName}</p>
            </div>
          )}
          {(hamlet.location || hamlet.address) && (
            <div className="rounded-2xl border border-[#E6ECE7] bg-white p-5 sm:col-span-2">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#7B887F]"><MapPin className="h-4 w-4 text-[#176B45]" />Lokasi dan Wilayah{hamlet.isDemoData ? " (Contoh)" : ""}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#58665D]">{[hamlet.location, hamlet.address].filter(Boolean).join(" · ")}</p>
              {hamlet.latitude !== null && hamlet.longitude !== null && (
                <a className="mt-2 inline-block text-xs font-semibold text-[#176B45] hover:underline" href={`https://www.google.com/maps?q=${hamlet.latitude},${hamlet.longitude}`} target="_blank" rel="noreferrer">Buka lokasi pada peta</a>
              )}
            </div>
          )}
          {hamlet.websiteUrl && (
            <div className="rounded-2xl border border-[#E6ECE7] bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">
                Website Resmi
              </p>
              <a
                href={hamlet.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-2 break-all text-sm font-semibold text-[#176B45] hover:underline"
              >
                {hamlet.websiteUrl}
                <ExternalLink className="h-4 w-4 shrink-0" />
              </a>
            </div>
          )}
        </section>

        {hamlet.statistics.length > 0 ? (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-[#1B2921]">Statistik Penduduk</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {hamlet.statistics.map((statistic) => (
                <div key={statistic.id} className="rounded-2xl border border-[#E6ECE7] bg-white p-5">
                  <p className="text-sm text-[#7B887F]">{statistic.label}</p>
                  <p className="mt-2 text-xl font-bold text-[#176B45]">{formatNumber(statistic.value)} <span className="text-xs font-medium text-[#7B887F]">{statistic.unit}</span></p>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-[#1B2921]">Statistik Penduduk</h2>
            <EmptyState title="Statistik dusun belum tersedia" description="Data penduduk akan ditampilkan setelah diisi." />
          </section>
        )}

        {hamlet.gallery.length > 0 ? (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-[#1B2921]">Galeri Dusun</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {hamlet.gallery.map((photo) => (
                <figure key={photo.id} className="overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white">
                  <SafeImage src={photo.imageUrl} alt={photo.title} className="h-56 w-full" />
                  <figcaption className="p-4"><h3 className="font-semibold text-[#1B2921]">{photo.title}</h3>{photo.caption && <p className="mt-1 text-sm text-[#7B887F]">{photo.caption}</p>}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-[#1B2921]">Galeri Dusun</h2>
            <EmptyState title="Galeri dusun masih kosong" description="Foto dusun akan tampil setelah diterbitkan." />
          </section>
        )}

        {hamlet.news.length > 0 ? (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-[#1B2921]">Berita Dusun</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {hamlet.news.map((news) => (
                <article key={news.id} className="overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white">
                  <SafeImage
                    src={news.imageUrl || "/images/hero-berita.jpg"}
                    alt={news.title}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="p-5">
                    <p className="text-xs text-[#7B887F]">{formatDate(news.publishedAt)} · {news.category}</p>
                    <h3 className="mt-2 font-bold text-[#1B2921]">{news.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm text-[#58665D]">{news.excerpt}</p>
                    {news.isPublished ? (
                      <Link href={`/berita/${news.slug}`} className="mt-3 inline-block text-sm font-semibold text-[#176B45] hover:underline">Baca berita</Link>
                    ) : (
                      <p className="mt-3 text-xs font-medium text-amber-700">Pratinjau demo · belum diterbitkan</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-[#1B2921]">Berita Dusun</h2>
            <EmptyState title="Belum ada berita dusun" description="Berita yang diterbitkan akan muncul di sini." />
          </section>
        )}

        {hamlet.potentials.length > 0 ? (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-[#1B2921]">Potensi Dusun</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {hamlet.potentials.map((potential) => (
                <article key={potential.id} className="overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white">
                  {potential.imageUrl && <SafeImage src={potential.imageUrl} alt={potential.title} className="h-44 w-full" />}
                  <div className="p-5"><p className="text-xs font-semibold text-[#176B45]">{potential.category}</p><h3 className="mt-1 font-bold text-[#1B2921]">{potential.title}</h3><p className="mt-2 text-sm text-[#58665D]">{potential.summary}</p></div>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-[#1B2921]">Potensi Dusun</h2>
            <EmptyState title="Belum ada potensi dusun" description="Data potensi akan tampil setelah ditambahkan." />
          </section>
        )}

        {hamlet.agendas.length > 0 ? (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-[#1B2921]">Kegiatan Masyarakat</h2>
            <div className="space-y-3">
              {hamlet.agendas.map((agenda) => (
                <article key={agenda.id} className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white p-4 sm:flex-row sm:items-center sm:p-5">
                  <SafeImage
                    src={agenda.imageUrl || "/images/hero-village.jpg"}
                    alt={agenda.title}
                    className="h-40 w-full shrink-0 rounded-xl object-cover sm:h-24 sm:w-36"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#176B45]">{agenda.category}</p>
                    <h3 className="mt-1 font-bold text-[#1B2921]">{agenda.title}</h3>
                    <p className="mt-1 text-sm text-[#7B887F]">{agenda.location} · {agenda.startTime}</p>
                  </div>
                  <time className="shrink-0 rounded-xl bg-[#F5F8F5] px-3 py-2 text-sm font-semibold text-[#176B45]">{formatDate(agenda.eventDate)}</time>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-[#1B2921]">Kegiatan Masyarakat</h2>
            <EmptyState title="Belum ada kegiatan" description="Kegiatan masyarakat yang diterbitkan akan muncul di sini." />
          </section>
        )}
      </main>
    </>
  );
}
