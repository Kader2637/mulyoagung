import { prisma } from "@/lib/prisma";
import { PageHero } from "@/components/layout/page-hero";
import { NewsExplorer } from "@/components/news/news-explorer";

export const dynamic = "force-dynamic";

export default async function BeritaPage() {
  const [news, announcements, agendas] = await Promise.all([
    prisma.news.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
    }),
    prisma.announcement.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
    }),
    prisma.villageAgenda.findMany({
      where: { isPublished: true },
      orderBy: { eventDate: "asc" },
      take: 4,
    }),
  ]);

  return (
    <main className="flex-1">
      <PageHero
        badge="Ruang Berita & Informasi Desa"
        title="Berita, Pengumuman & Agenda"
        description="Liputan pembangunan desa, kegiatan masyarakat, pengumuman resmi pemerintah desa, dan jadwal agenda terdekat."
        breadcrumbLabel="Berita"
        backgroundImage="/images/hero-berita.jpg"
        focalClass="object-center"
        rightSlot={
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-3.5">
              <p className="text-xl font-bold text-white">{news.length}</p>
              <p className="text-[11px] text-emerald-200">Berita</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-3.5">
              <p className="text-xl font-bold text-emerald-300">{announcements.length}</p>
              <p className="text-[11px] text-emerald-200">Pengumuman</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-3.5">
              <p className="text-xl font-bold text-white">{agendas.length}</p>
              <p className="text-[11px] text-emerald-200">Agenda</p>
            </div>
          </div>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <NewsExplorer
          news={news.map((n) => ({
            id: n.id,
            title: n.title,
            slug: n.slug,
            category: n.category,
            excerpt: n.excerpt,
            imageUrl: n.imageUrl,
            publishedAt: n.publishedAt.toISOString(),
          }))}
          announcements={announcements.map((a) => ({
            id: a.id,
            title: a.title,
            category: a.category,
            priority: a.priority,
            content: a.content,
            publishedAt: a.publishedAt.toISOString(),
          }))}
          agendas={agendas.map((ag) => ({
            id: ag.id,
            title: ag.title,
            category: ag.category,
            location: ag.location,
            eventDate: ag.eventDate.toISOString(),
            startTime: ag.startTime,
          }))}
        />
      </section>
    </main>
  );
}
