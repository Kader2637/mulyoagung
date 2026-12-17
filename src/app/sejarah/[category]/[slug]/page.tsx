import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  FileCheck2,
  FileText,
  MapPin,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function makeSectionId(title: string, index: number) {
  const slug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `bagian-${index}-${slug}`;
}

export default async function HistoryEntryPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category: categorySlug, slug } = await params;
  const [entry, profile] = await Promise.all([
    prisma.historyEntry.findFirst({
      where: {
        slug,
        isPublished: true,
        category: { slug: categorySlug, isPublished: true },
      },
      include: {
        category: {
          select: { name: true, slug: true },
        },
      },
    }),
    prisma.villageProfile.findFirst({ select: { villageName: true } }),
  ]);
  if (!entry) notFound();

  const villageName = profile?.villageName || "Desa Mulyo Agung";
  const categoryHref =
    entry.category.slug === "sejarah-desa"
      ? "/sejarah"
      : `/sejarah/${entry.category.slug}`;
  const backLabel =
    entry.category.slug === "sejarah-desa"
      ? "Kembali ke semua arsip sejarah"
      : `Kembali ke ${entry.category.name}`;
  const contentBlocks = entry.description
    .split(/\n\s*\n/)
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text, index) => {
      const [firstLine, ...remainingLines] = text.split("\n");
      const title = firstLine.startsWith("## ")
        ? firstLine.slice(3).trim()
        : null;
      const body = title ? remainingLines.join("\n").trim() : text;
      return {
        id: title ? makeSectionId(title, index) : undefined,
        title,
        body,
      };
    });
  const evidenceIsImage =
    !!entry.evidenceUrl && /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(entry.evidenceUrl);

  return (
    <main className="flex-1 bg-[#F8FAF7]">
      <div className="mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 sm:pb-20 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[#7B887F]">
          <Link href="/sejarah" className="hover:text-[#176B45]">
            Arsip Sejarah
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={categoryHref}
            className="hover:text-[#176B45]"
          >
            {entry.category.name}
          </Link>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <article className="min-w-0 overflow-hidden rounded-3xl border border-[#E6ECE7] bg-white shadow-sm">
            <header className="space-y-4 p-5 sm:p-8 sm:pb-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{entry.category.name}</Badge>
                {entry.year && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-[#7B887F]">
                    <CalendarDays className="h-4 w-4" />
                    {entry.year}
                  </span>
                )}
                {entry.isDemoData && (
                  <Badge variant="warning">Simulasi · belum terverifikasi</Badge>
                )}
              </div>
              <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#1B2921] sm:text-4xl">
                {entry.title}
              </h1>
              <p className="text-sm leading-relaxed text-[#7B887F]">
                Arsip cerita dan dokumentasi {villageName}.
              </p>
            </header>

            {entry.imageUrl && (
              <figure className="border-y border-[#E6ECE7] bg-[#F3F7F4]">
                <div className="relative h-[240px] w-full overflow-hidden sm:h-[300px] lg:h-[360px]">
                  <SafeImage
                    src={entry.imageUrl}
                    alt={entry.title}
                    className="h-full w-full object-cover"
                    fallbackLabel="Dokumentasi cerita belum tersedia"
                  />
                  {(entry.isDemoData || !entry.evidenceUrl) && (
                    <Badge className="absolute bottom-4 left-4 border border-white/30 bg-black/60 text-white">
                      {entry.category.slug === "penemuan-artefak"
                        ? "Ilustrasi · bukan bukti penemuan"
                        : "Ilustrasi · bukan dokumen sejarah"}
                    </Badge>
                  )}
                </div>
              </figure>
            )}

            <div className="space-y-9 p-5 sm:p-8">
              <div id="isi-cerita" className="max-w-[68ch] space-y-8">
                {contentBlocks.map((block, index) => (
                  <section
                    key={`${block.id || "paragraf"}-${index}`}
                    id={block.id}
                    className="scroll-mt-24 space-y-2.5"
                  >
                    {block.title && (
                      <h2 className="text-xl font-bold leading-snug text-[#1B2921] sm:text-2xl">
                        {block.title}
                      </h2>
                    )}
                    {block.body && (
                      <p
                        className={`whitespace-pre-line text-[15px] leading-7 text-[#4F5F55] ${
                          index === 0 && !block.title
                            ? "border-l-2 border-[#176B45] pl-4 text-base leading-7 text-[#34463A]"
                            : ""
                        }`}
                      >
                        {block.body}
                      </p>
                    )}
                  </section>
                ))}
              </div>

              <section
                id="dokumentasi"
                className="scroll-mt-24 space-y-4 border-t border-[#E6ECE7] pt-8"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#176B45]">
                    <FileCheck2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-[#1B2921]">
                      Dokumentasi dan Bukti Pendukung
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-[#7B887F]">
                      Foto cerita, catatan lapangan, dan sumber arsip ditampilkan terpisah agar ilustrasi tidak dianggap sebagai bukti.
                    </p>
                  </div>
                </div>

                {entry.evidenceDescription && (
                  <div className="rounded-2xl border border-[#DCE9DF] bg-[#F8FAF7] p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#176B45]">
                      Keterangan sumber
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#58665D]">
                      {entry.evidenceDescription}
                    </p>
                  </div>
                )}

                {evidenceIsImage && entry.evidenceUrl && (
                  <figure className="overflow-hidden rounded-2xl border border-[#E6ECE7]">
                    <SafeImage
                      src={entry.evidenceUrl}
                      alt={entry.evidenceDescription || `Bukti ${entry.title}`}
                      className="max-h-[520px] w-full object-contain"
                      fallbackLabel="Bukti gambar tidak dapat dimuat"
                    />
                    <figcaption className="flex items-center justify-between gap-3 bg-[#F8FAF7] px-4 py-3 text-xs text-[#58665D]">
                      <span>
                        {entry.isDemoData
                          ? "Lampiran demo — verifikasi sumber sebelum digunakan."
                          : entry.evidenceDescription || "Dokumentasi pendukung"}
                      </span>
                      <a
                        href={entry.evidenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Buka gambar bukti dalam tab baru"
                        className="shrink-0 text-[#176B45] hover:underline"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </figcaption>
                  </figure>
                )}

                {entry.evidenceUrl && !evidenceIsImage && (
                  <a
                    href={entry.evidenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-2xl border border-[#E6ECE7] bg-white p-4 transition-colors hover:border-[#176B45]/40 hover:bg-[#F8FAF7]"
                  >
                    <FileText className="h-5 w-5 shrink-0 text-[#176B45]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-[#1B2921]">
                        {entry.evidenceDescription || "Buka dokumen sumber"}
                      </span>
                      <span className="mt-1 block truncate text-xs text-[#7B887F]">
                        Buka lampiran di tab baru
                      </span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#176B45]" />
                  </a>
                )}

                {!entry.evidenceUrl && (
                  <div className="rounded-2xl border border-dashed border-[#C7D6CB] bg-[#F8FAF7] p-5">
                    <p className="font-semibold text-[#1B2921]">
                      Belum ada berkas bukti yang dilampirkan
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#7B887F]">
                      Unggah foto atau arsip sumber yang telah diverifikasi melalui panel Super Admin. Gambar ilustrasi tidak menggantikan bukti.
                    </p>
                  </div>
                )}
              </section>

              <Link
                href={categoryHref}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#176B45] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                {backLabel}
              </Link>
            </div>
          </article>

          <aside className="space-y-5 lg:sticky lg:top-24">
            <section className="rounded-3xl border border-[#E6ECE7] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 border-b border-[#E6ECE7] pb-3">
                <BookOpen className="h-4 w-4 text-[#176B45]" />
                <h2 className="font-bold text-[#1B2921]">Daftar Isi</h2>
              </div>
              <nav
                aria-label="Daftar isi cerita"
                className="mt-3 max-h-80 space-y-1 overflow-y-auto pr-1"
              >
                <a
                  href="#isi-cerita"
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-[#58665D] hover:bg-[#F3F7F4] hover:text-[#176B45]"
                >
                  Isi cerita
                </a>
                {contentBlocks.map(
                  (block) =>
                    block.title &&
                    block.id && (
                      <a
                        key={block.id}
                        href={`#${block.id}`}
                        className="block rounded-lg px-3 py-2 text-sm text-[#58665D] hover:bg-[#F3F7F4] hover:text-[#176B45]"
                      >
                        {block.title}
                      </a>
                    )
                )}
                <a
                  href="#dokumentasi"
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-[#58665D] hover:bg-[#F3F7F4] hover:text-[#176B45]"
                >
                  Dokumentasi dan bukti
                </a>
              </nav>
            </section>

            <section className="space-y-4 rounded-3xl bg-[#0B1E14] p-5 text-white">
              <div className="flex items-center gap-2 text-emerald-200">
                <MapPin className="h-4 w-4" />
                <h2 className="text-sm font-bold">Ringkasan Arsip</h2>
              </div>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-emerald-100/65">Kategori</dt>
                  <dd className="mt-0.5 font-medium">{entry.category.name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-emerald-100/65">Tahun / periode</dt>
                  <dd className="mt-0.5 font-medium">{entry.year || "Belum dicatat"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-emerald-100/65">Status sumber</dt>
                  <dd className="mt-0.5 font-medium">
                    {entry.isDemoData ? "Simulasi · belum terverifikasi" : "Arsip desa"}
                  </dd>
                </div>
              </dl>
              {entry.isDemoData && (
                <p className="rounded-xl border border-amber-200/20 bg-amber-200/10 p-3 text-xs leading-relaxed text-amber-100">
                  Data ini hanya contoh tampilan, bukan catatan peristiwa atau bukti sejarah yang terverifikasi.
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
