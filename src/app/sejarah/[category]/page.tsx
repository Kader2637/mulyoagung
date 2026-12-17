import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHero } from "@/components/layout/page-hero";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";

export const dynamic = "force-dynamic";

export default async function HistoryCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categorySlug } = await params;
  const category = await prisma.historyCategory.findFirst({
    where: { slug: categorySlug, isPublished: true },
    include: {
      entries: {
        where: { isPublished: true },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      },
    },
  });
  if (!category) notFound();
  if (category.slug === "sejarah-desa" && category.entries[0]) {
    redirect(`/sejarah/${category.slug}/${category.entries[0].slug}`);
  }

  return (
    <>
      <PageHero
        badge={category.isDemoData ? "Kategori Demo" : "Arsip Resmi"}
        title={category.name}
        description={category.description || "Kumpulan cerita, catatan, dan bukti sejarah desa."}
        breadcrumbLabel={category.name}
        backgroundImage="/images/hero-profil.jpg"
        compact
      />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {category.entries.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#C7D6CB] bg-white p-8 text-center text-sm text-[#7B887F]">
            Belum ada cerita yang dipublikasikan pada kategori ini.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {category.entries.map((entry) => {
              const entryHref = `/sejarah/${category.slug}/${entry.slug}`;
              const summary = entry.description
                .split(/\n\s*\n/)[0]
                .replace(/^##\s+/, "");

              return (
                <article
                  key={entry.id}
                  id={entry.slug}
                  className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C7D6CB] hover:shadow-lg"
                >
                  <Link
                    href={entryHref}
                    aria-label={`Buka cerita: ${entry.title}`}
                    className="relative block aspect-[16/10] overflow-hidden bg-[#EAF5EF]"
                  >
                    <SafeImage
                      src={entry.imageUrl}
                      alt={entry.title}
                      fallbackLabel="Ilustrasi belum tersedia"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {(entry.isDemoData || !entry.evidenceUrl) && (
                      <Badge className="absolute bottom-3 left-3 border border-white/30 bg-black/60 text-white">
                        Ilustrasi · bukan bukti
                      </Badge>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {entry.year && (
                        <span className="text-xs font-semibold text-[#176B45]">
                          {entry.year}
                        </span>
                      )}
                      {entry.isDemoData && (
                        <Badge variant="warning">
                          Simulasi · belum terverifikasi
                        </Badge>
                      )}
                    </div>
                    <h2 className="mt-3 text-lg font-bold leading-snug text-[#1B2921]">
                      <Link
                        href={entryHref}
                        className="transition-colors hover:text-[#176B45]"
                      >
                        {entry.title}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-[#58665D]">
                      {summary}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#EDF1EE] pt-4">
                      <span className="text-xs text-[#7B887F]">
                        {entry.evidenceUrl
                          ? "Dokumentasi terlampir"
                          : "Detail sumber di dalam"}
                      </span>
                      <Link
                        href={entryHref}
                        className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#176B45] hover:underline"
                      >
                        Baca detail <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
