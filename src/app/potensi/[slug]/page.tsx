import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/motion/primitives";
import { ArrowLeft, ArrowRight, Compass, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PotensiDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const potential = await prisma.villagePotential.findUnique({
    where: { slug },
  });

  if (!potential) {
    notFound();
  }

  const related = await prisma.villagePotential.findMany({
    where: { isPublished: true, NOT: { id: potential.id } },
    orderBy: { createdAt: "asc" },
    take: 4,
  });

  const paragraphs = potential.description
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/potensi"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7B887F] hover:text-[#176B45] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Potensi Desa
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Main Content (8 Cols) */}
        <Reveal variant="fade-up" className="lg:col-span-8">
          <article className="overflow-hidden rounded-3xl border border-[#E6ECE7] bg-white shadow-xs">
            <div className="p-6 sm:p-10 pb-0 space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#7B887F]">
                <Badge>{potential.category}</Badge>
                {potential.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#176B45]" />
                    {potential.location}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1B2921] leading-snug">
                {potential.title}
              </h1>
            </div>

            <div className="px-6 sm:px-10 pt-6">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#E6ECE7] bg-[#EAF5EF]">
                <SafeImage
                  src={potential.imageUrl || "/images/hero-village.jpg"}
                  alt={potential.title}
                  className="h-full w-full object-cover"
                  fallbackLabel={potential.category}
                />
              </div>
            </div>

            <div className="p-6 sm:p-10 space-y-6">
              <p className="text-base sm:text-lg font-medium text-[#1B2921] bg-[#F8FAF7] p-5 rounded-2xl border-l-4 border-[#176B45] leading-relaxed">
                {potential.summary}
              </p>

              <div className="space-y-4 text-base text-[#1B2921]/90 leading-[1.85]">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          </article>
        </Reveal>

        {/* Sidebar Potensi Lainnya (4 Cols) */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-[#E6ECE7] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6ECE7] pb-3">
              <h2 className="text-base font-bold text-[#1B2921]">
                Potensi Desa Lainnya
              </h2>
              <Link
                href="/potensi"
                className="text-xs font-semibold text-[#176B45] hover:underline inline-flex items-center gap-1"
              >
                Semua
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {related.length === 0 ? (
              <EmptyState title="Belum ada potensi terkait" description="Data potensi lainnya akan tampil setelah diterbitkan." />
            ) : <div className="space-y-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/potensi/${item.slug}`}
                  className="group flex items-start gap-3 rounded-2xl p-2.5 -mx-2.5 transition-colors hover:bg-[#F8FAF7]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#176B45] shrink-0">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#176B45]">
                      {item.category}
                    </span>
                    <h3 className="text-sm font-bold text-[#1B2921] group-hover:text-[#176B45] line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>}
          </div>
        </aside>
      </div>
    </main>
  );
}
