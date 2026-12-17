import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { CopyLinkButton } from "@/components/news/copy-link-button";
import { Reveal } from "@/components/motion/primitives";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, ArrowRight, Calendar, Clock, User } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await prisma.news.findUnique({
    where: { slug },
    include: { author: { select: { name: true } } },
  });

  if (!article) {
    notFound();
  }

  const relatedNews = await prisma.news.findMany({
    where: { isPublished: true, NOT: { id: article.id } },
    orderBy: { publishedAt: "desc" },
    take: 4,
  });

  const wordCount = article.content.trim().split(/\s+/).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 180));
  const paragraphs = article.content
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Top Breadcrumb & Share Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/berita"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7B887F] hover:text-[#176B45] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Berita & Pengumuman
        </Link>
        <CopyLinkButton />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Main Editorial Article (8 Cols) */}
        <Reveal variant="fade-up" className="lg:col-span-8">
          <article className="overflow-hidden rounded-3xl border border-[#E6ECE7] bg-white shadow-xs">
            <div className="p-6 sm:p-10 pb-0 space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#7B887F]">
                <Badge>{article.category}</Badge>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#176B45]" />
                  {formatDate(article.publishedAt)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#176B45]" />
                  {readMinutes} menit baca
                </span>
                {article.author && (
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-[#176B45]" />
                    {article.author.name}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1B2921] leading-snug">
                {article.title}
              </h1>
            </div>

            <div className="px-6 sm:px-10 pt-6">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#E6ECE7] bg-[#EAF5EF]">
                <SafeImage
                  src={article.imageUrl}
                  alt={article.title}
                  className="h-full w-full object-cover"
                  fallbackLabel={article.category}
                />
              </div>
            </div>

            <div className="p-6 sm:p-10 space-y-6">
              <p className="text-base sm:text-lg font-medium text-[#1B2921] bg-[#F8FAF7] p-5 rounded-2xl border-l-4 border-[#176B45] leading-relaxed">
                {article.excerpt}
              </p>

              <div className="space-y-4 text-base text-[#1B2921]/90 leading-[1.85]">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          </article>
        </Reveal>

        {/* Sidebar Berita Terkait (4 Cols) */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-[#E6ECE7] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6ECE7] pb-3">
              <h2 className="text-base font-bold text-[#1B2921]">
                Berita Terkait Lainnya
              </h2>
              <Link
                href="/berita"
                className="text-xs font-semibold text-[#176B45] hover:underline inline-flex items-center gap-1"
              >
                Semua
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {relatedNews.length === 0 ? (
              <p className="text-xs text-[#7B887F]">Belum ada berita lainnya.</p>
            ) : (
              <div className="space-y-3">
                {relatedNews.map((item) => (
                  <Link
                    key={item.id}
                    href={`/berita/${item.slug}`}
                    className="group flex gap-3.5 items-start rounded-2xl p-2 -mx-2 transition-colors hover:bg-[#F8FAF7]"
                  >
                    <div className="w-24 aspect-[4/3] shrink-0 overflow-hidden rounded-xl bg-[#EAF5EF]">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        fallbackLabel={item.category}
                      />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#176B45]">
                        {item.category}
                      </span>
                      <h3 className="text-sm font-bold text-[#1B2921] group-hover:text-[#176B45] line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      <span className="block text-[11px] text-[#7B887F]">
                        {formatDate(item.publishedAt)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-[#0B1E14] text-white p-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Partisipasi Warga
            </p>
            <h3 className="text-base font-bold">
              Punya Aspirasi atau Laporan Lingkungan?
            </h3>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              Sampaikan langsung kepada perangkat desa dan pantau progresnya
              dengan nomor tiket.
            </p>
            <Link
              href="/pengaduan"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#176B45] hover:bg-emerald-50 transition-colors"
            >
              Buat Pengaduan
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
