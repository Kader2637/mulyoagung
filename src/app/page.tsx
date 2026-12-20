import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  FileText,
  Megaphone,
  MessageSquareWarning,
  Phone,
  Search,
  Store,
  Package,
  Compass,
  Info,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, formatWhatsAppLink } from "@/lib/utils";
import { HeroSection } from "@/components/home/hero-section";
import {
  VillageCarousel,
  type CarouselSlide,
} from "@/components/home/village-carousel";
import { VillageGallery } from "@/components/home/village-gallery";
import { VillageTimeline } from "@/components/home/village-timeline";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { EmptyState } from "@/components/ui/empty-state";
import {
  AnimatedCounter,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/primitives";
import { VillageMapClient } from "@/components/map/village-map-client";

export const dynamic = "force-dynamic";

const DIGITAL_SERVICES = [
  {
    title: "Informasi Administrasi",
    description:
      "Persyaratan surat pengantar, domisili, dan SKU serta pengajuan awal secara online.",
    href: "/layanan",
    icon: FileText,
    tag: "Pelayanan Publik",
  },
  {
    title: "Pengaduan Masyarakat",
    description:
      "Sampaikan aspirasi atau laporan lingkungan lengkap dengan foto bukti dan nomor tiket.",
    href: "/pengaduan",
    icon: MessageSquareWarning,
    tag: "Transparan",
  },
  {
    title: "Informasi & Agenda Desa",
    description:
      "Berita pembangunan, jadwal musyawarah, gotong royong, dan pengumuman resmi.",
    href: "/berita",
    icon: CalendarDays,
    tag: "Kabar Terkini",
  },
  {
    title: "Direktori UMKM",
    description:
      "Produk unggulan warga desa beserta kontak langsung pelaku usaha lokal.",
    href: "/umkm",
    icon: Store,
    tag: "Ekonomi Lokal",
  },
];

export default async function HomePage() {
  const [
    profile,
    statistics,
    news,
    announcements,
    umkms,
    potentials,
    locations,
    boundaries,
    agendas,
    gallery,
    timeline,
    heroSlides,
    historyEntries,
  ] = await Promise.all([
    prisma.villageProfile.findFirst(),
    prisma.villageStatistic.findMany({ orderBy: { displayOrder: "asc" } }),
    prisma.news.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
      take: 4,
    }),
    prisma.announcement.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
    prisma.umkm.findMany({
      where: { isActive: true },
      include: {
        category: true,
        catalogItems: {
          where: { isAvailable: true },
          orderBy: { createdAt: "desc" },
          take: 2,
        },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
    prisma.villagePotential.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "asc" },
      take: 5,
    }),
    prisma.villageLocation.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.villageBoundary.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.villageAgenda.findMany({
      where: { isPublished: true },
      orderBy: { eventDate: "asc" },
      take: 3,
    }),
    prisma.villageGalleryItem.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.villageTimelineItem.findMany({
      orderBy: { displayOrder: "asc" },
    }),
    prisma.heroSlide.findMany({
      where: { isActive: true },
      orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
    }),
    prisma.historyEntry.findMany({
      where: {
        isPublished: true,
        category: { isPublished: true },
      },
      include: { category: { select: { name: true, slug: true } } },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      take: 3,
    }),
  ]);

  const hasDemoStats = statistics.some((s) => s.isDemoData);
  const featuredNews = news[0];
  const supportingNews = news.slice(1);
  const featuredPotential = potentials[0];
  const otherPotentials = potentials.slice(1);

  // Build Featured Village Carousel slides from real DB records
  const carouselSlides: CarouselSlide[] = [
    {
      id: "slide-panorama",
      tag: "Panorama Desa",
      title: `Pesona Alam ${profile?.villageName ?? "Desa Mulyo Agung"}`,
      description:
        profile?.tagline ||
        "Hamparan persawahan terasering, udara sejuk perbukitan, dan kehidupan masyarakat yang harmonis.",
      imageUrl: profile?.heroImageUrl || "/images/hero-village.jpg",
    },
    ...umkms.slice(0, 2).map((u) => ({
      id: `slide-umkm-${u.id}`,
      tag: `UMKM • ${u.category.name}`,
      title: u.name,
      description: u.description,
      imageUrl: u.imageUrl || "/images/umkm-kopi.jpg",
    })),
    ...gallery.slice(0, 2).map((g) => ({
      id: `slide-gal-${g.id}`,
      tag: g.category,
      title: g.title,
      description:
        g.caption || "Dokumentasi kehidupan dan potensi unggulan desa.",
      imageUrl: g.imageUrl,
    })),
  ];

  return (
      <main className="flex-1">
        {/* 4. Hero Section — Immersive Slideshow */}
        <HeroSection
          villageName={profile?.villageName ?? "Desa Mulyo Agung"}
          tagline={profile?.tagline || "Satu Desa, Ribuan Cerita."}
          district={profile?.district ?? "Kecamatan Cibiru"}
          regency={profile?.regency ?? "Kabupaten Bandung"}
          slides={heroSlides}
          videoUrl={profile?.heroVideoUrl ?? null}
        />

        {/* 5. Featured Village Carousel */}
        <section className="mx-auto max-w-7xl px-4 pt-14 pb-6 sm:px-6 lg:px-8">
          <Reveal variant="fade-up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                  Sorotan Visual
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2921] mt-1">
                  Menjelajahi Suasana & Kehidupan Desa
                </h2>
              </div>
              <span className="text-xs text-[#7B887F]">
                Geser atau gunakan tombol navigasi
              </span>
            </div>
            <VillageCarousel slides={carouselSlides} />
          </Reveal>
        </section>

        {/* 6. Section Profil Desa (Editorial Asymmetric) */}
        <section
          id="profil-ringkas"
          className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
        >
          <Reveal variant="fade-up">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-3xl border border-[#E6ECE7] bg-white">
                  <SafeImage
                    src="/images/umkm-bambu.jpg"
                    alt="Kehidupan dan kerajinan warga desa"
                    className="aspect-[4/5] w-full object-cover"
                    fallbackLabel="Profil Desa"
                  />
                  <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/92 backdrop-blur-md p-4 border border-[#E6ECE7]">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#176B45]">
                      Kantor Pemerintahan
                    </p>
                    <p className="text-xs font-medium text-[#1B2921] mt-0.5">
                      {profile?.address}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                    Profil Desa
                  </span>
                  {(profile?.isDemoData || hasDemoStats) && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                      <Info className="h-3 w-3" />
                      Data Demo — Dikelola Admin
                    </span>
                  )}
                </div>

                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1B2921] leading-tight">
                  Mengenal Lebih Dekat Desa Kami
                </h2>

                <p className="text-base leading-relaxed text-[#7B887F]">
                  {profile?.description}
                </p>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 pt-4 border-t border-[#E6ECE7]">
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-[#1B2921]">
                      Visi Pembangunan
                    </h3>
                    <p className="text-sm leading-relaxed text-[#7B887F]">
                      {profile?.vision}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-[#1B2921]">
                      Sejarah Singkat
                    </h3>
                    <p className="text-sm leading-relaxed text-[#7B887F] line-clamp-4">
                      {profile?.history}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <Button asChild size="lg">
                    <Link href="/profil-desa">
                      Selengkapnya
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* 7. Desa Dalam Angka (Clean Editorial Counters) */}
        <section className="border-y border-[#E6ECE7] bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal variant="fade-up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                    Statistik Wilayah
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2921] mt-1">
                    Desa Dalam Angka
                  </h2>
                </div>
                {hasDemoStats && (
                  <span className="text-xs text-[#7B887F]">
                    *Angka demo — dapat diperbarui melalui Dashboard Admin
                  </span>
                )}
              </div>

              {statistics.length === 0 ? (
                <EmptyState title="Statistik belum tersedia" description="Data statistik desa akan tampil setelah dilengkapi." />
              ) : (
                <div className="grid grid-cols-2 gap-8 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#E6ECE7]">
                  {statistics.map((stat) => (
                    <div key={stat.id} className="pt-4 lg:pt-0 lg:pl-8 first:pl-0">
                      <p className="text-3xl sm:text-5xl font-bold tracking-tight text-[#176B45]">
                        <AnimatedCounter value={stat.value} />
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#1B2921]">
                        {stat.label}
                      </p>
                      {stat.unit && (
                        <p className="text-xs text-[#7B887F]">{stat.unit}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Reveal>
          </div>
        </section>

        {/* 8. Interactive Village Explorer */}
        <section
          id="peta-desa"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <Reveal variant="fade-up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                  Eksplorasi Geografis
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2921] mt-1">
                  Interactive Village Explorer
                </h2>
                <p className="text-sm text-[#7B887F] mt-1 max-w-2xl">
                  Jelajahi batas wilayah, jaringan jalan, fasilitas umum, UMKM,
                  serta ukur jarak langsung maupun rute jalan antar lokasi.
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/profil-desa#peta">
                  Lihat di Halaman Profil
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Reveal>

          <Reveal variant="fade-in" delay={0.08}>
            {locations.length === 0 && boundaries.length === 0 && (
              <EmptyState
                title="Data peta belum tersedia"
                description="Lokasi fasilitas dan batas wilayah akan tampil setelah ditambahkan."
                className="mb-4"
              />
            )}
            <VillageMapClient
              locations={locations}
              boundaries={boundaries}
              center={[
                profile?.latitude ?? -6.914744,
                profile?.longitude ?? 107.717613,
              ]}
              height="520px"
            />
          </Reveal>
        </section>

        {/* 9. Potensi Desa (Asymmetric Editorial Layout) */}
        <section
          id="potensi-desa"
          className="border-y border-[#E6ECE7] bg-white py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
            <Reveal variant="fade-up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                    Kekayaan Lokal
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2921] mt-1">
                    Potensi Unggulan Desa
                  </h2>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href="/potensi">
                    Semua Potensi
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </Reveal>

            {potentials.length === 0 ? (
              <EmptyState title="Belum ada potensi desa" description="Informasi potensi akan tampil setelah ditambahkan." />
            ) : (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {featuredPotential && (
                <Reveal variant="slide-left" className="lg:col-span-6">
                  <Link
                    href={`/potensi/${featuredPotential.slug}`}
                    className="group relative block h-full min-h-[340px] overflow-hidden rounded-3xl border border-[#E6ECE7] bg-[#0B1E14] text-white"
                  >
                    <SafeImage
                      src={featuredPotential.imageUrl || "/images/hero-village.jpg"}
                      alt={featuredPotential.title}
                      className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#08170F]/95 via-[#08170F]/45 to-transparent" />
                    <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-8 space-y-2">
                      <span className="inline-block self-start rounded-full bg-emerald-400/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
                        {featuredPotential.category}
                      </span>
                      <h3 className="text-2xl font-bold group-hover:text-emerald-300 transition-colors">
                        {featuredPotential.title}
                      </h3>
                      <p className="text-sm text-white/85 leading-relaxed">
                        {featuredPotential.summary}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              )}

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {otherPotentials.map((p) => (
                  <Reveal key={p.id} variant="fade-up">
                    <Link
                      href={`/potensi/${p.slug}`}
                      className="group block h-full overflow-hidden rounded-2xl border border-[#E6ECE7] bg-[#F8FAF7] transition-colors hover:bg-white hover:border-[#176B45]/35"
                    >
                      {p.imageUrl && (
                        <div className="aspect-[16/10] overflow-hidden bg-[#EAF5EF]">
                          <SafeImage
                            src={p.imageUrl}
                            alt={p.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="space-y-2 p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#176B45]">
                            {p.category}
                          </span>
                          <Compass className="h-4 w-4 text-[#20A36A]" />
                        </div>
                        <h3 className="text-base font-bold text-[#1B2921]">
                          {p.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-[#7B887F]">
                          {p.summary}
                        </p>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
            )}
          </div>
        </section>

        {/* 10. Direktori UMKM Desa */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal variant="fade-up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                  Marketplace Lokal
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2921] mt-1">
                  Direktori UMKM Desa
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/umkm">
                  Jelajahi Semua UMKM
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {umkms.length === 0 ? (
              <EmptyState
                title="Belum ada UMKM terdaftar"
                description="Usaha warga akan muncul setelah data ditambahkan."
                className="sm:col-span-2 lg:col-span-4"
              />
            ) : umkms.map((item) => (
              <StaggerItem key={item.id}>
                <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#176B45]/40 hover:shadow-md">
                  <Link
                    href={`/umkm/${item.slug}`}
                    className="block aspect-[4/3] overflow-hidden bg-[#EAF5EF]"
                  >
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                      fallbackLabel={item.name}
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <Badge
                      variant="default"
                      className="self-start text-[11px] mb-2"
                    >
                      {item.category.name}
                    </Badge>
                    <Link
                      href={`/umkm/${item.slug}`}
                      className="text-base font-semibold text-[#1B2921] hover:text-[#176B45] line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-xs text-[#7B887F] line-clamp-2 flex-1">
                      {item.description}
                    </p>
                    {item.catalogItems.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[#176B45]">
                          <Package className="h-3 w-3" />
                          Produk tersedia
                        </p>
                        <ul className="space-y-1">
                          {item.catalogItems.map((product) => (
                            <li
                              key={product.id}
                              className="flex items-start justify-between gap-2 text-[11px] text-[#58665D]"
                            >
                              <span className="line-clamp-1">{product.name}</span>
                              {product.price !== null && (
                                <span className="shrink-0 font-semibold text-[#176B45]">
                                  {new Intl.NumberFormat("id-ID", {
                                    style: "currency",
                                    currency: "IDR",
                                    maximumFractionDigits: 0,
                                  }).format(product.price)}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="mt-3 pt-3 border-t border-[#E6ECE7] flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#7B887F] truncate">
                        {item.location}
                      </span>
                      <a
                        href={formatWhatsAppLink(
                          item.whatsapp,
                          `Halo ${item.name}, saya melihat usaha Anda di ${profile?.villageName ?? "Desa Mulyo Agung"}.`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#EAF5EF] px-2.5 py-1 text-xs font-semibold text-[#176B45] hover:bg-[#176B45] hover:text-white transition-colors shrink-0"
                      >
                        <Phone className="h-3 w-3" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        {/* 11 & 16. Berita, Pengumuman & Agenda Desa */}
        <section className="border-y border-[#E6ECE7] bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            <Reveal variant="fade-up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                    Portal Kabar & Kegiatan
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2921] mt-1">
                    Berita, Pengumuman & Agenda Desa
                  </h2>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href="/berita">
                    Semua Berita
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8 space-y-6">
                {news.length === 0 && (
                  <EmptyState title="Belum ada berita" description="Berita desa akan ditampilkan setelah diterbitkan." />
                )}
                {featuredNews && (
                  <Reveal variant="fade-up">
                    <Link
                      href={`/berita/${featuredNews.slug}`}
                      className="group grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl border border-[#E6ECE7] bg-[#F8FAF7] transition-all hover:border-[#176B45]/40 hover:bg-white hover:shadow-md"
                    >
                      <div className="md:col-span-6 aspect-[16/11] md:aspect-auto overflow-hidden bg-[#EAF5EF]">
                        <SafeImage
                          src={featuredNews.imageUrl}
                          alt={featuredNews.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          fallbackLabel={featuredNews.category}
                        />
                      </div>
                      <div className="md:col-span-6 p-6 flex flex-col justify-center space-y-3">
                        <div className="flex items-center gap-2">
                          <Badge>{featuredNews.category}</Badge>
                          <span className="text-xs text-[#7B887F]">
                            {formatDate(featuredNews.publishedAt)}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-[#1B2921] group-hover:text-[#176B45] leading-snug">
                          {featuredNews.title}
                        </h3>
                        <p className="text-sm text-[#7B887F] line-clamp-3 leading-relaxed">
                          {featuredNews.excerpt}
                        </p>
                      </div>
                    </Link>
                  </Reveal>
                )}

                {supportingNews.length > 0 && (
                  <div className="divide-y divide-[#E6ECE7] rounded-2xl border border-[#E6ECE7] bg-white">
                    {supportingNews.map((item) => (
                      <Link
                        key={item.id}
                        href={`/berita/${item.slug}`}
                        className="group flex items-center justify-between gap-4 p-4 transition-colors hover:bg-[#F8FAF7]"
                      >
                        {item.imageUrl && (
                          <SafeImage
                            src={item.imageUrl}
                            alt={item.title}
                            className="h-16 w-20 shrink-0 rounded-lg object-cover sm:h-20 sm:w-28"
                            fallbackLabel={item.category}
                          />
                        )}
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 text-xs text-[#7B887F]">
                            <span className="font-semibold text-[#176B45]">
                              {item.category}
                            </span>
                            <span>•</span>
                            <span>{formatDate(item.publishedAt)}</span>
                          </div>
                          <h4 className="text-sm font-semibold text-[#1B2921] group-hover:text-[#176B45] truncate">
                            {item.title}
                          </h4>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[#7B887F] group-hover:text-[#176B45] shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Pengumuman & Agenda */}
              <div className="lg:col-span-4 space-y-5">
                <div className="rounded-2xl border border-[#E6ECE7] bg-[#F8FAF7] p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Megaphone className="h-4 w-4 text-[#176B45]" />
                    <h3 className="text-sm font-bold text-[#1B2921]">
                      Pengumuman Resmi
                    </h3>
                  </div>
                  {announcements.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#C9D8CE] bg-white p-4 text-xs text-[#7B887F]">
                      Belum ada pengumuman yang diterbitkan.
                    </p>
                  ) : announcements.map((ann) => (
                    <div
                      key={ann.id}
                      className="rounded-xl border border-[#E6ECE7] bg-white p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant={
                            ann.priority === "MENDESAK"
                              ? "destructive"
                              : ann.priority === "PENTING"
                              ? "warning"
                              : "secondary"
                          }
                          className="text-[10px] px-2 py-0.5"
                        >
                          {ann.priority}
                        </Badge>
                        <span className="text-[11px] text-[#7B887F]">
                          {formatDate(ann.publishedAt)}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-[#1B2921]">
                        {ann.title}
                      </h4>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E6ECE7] bg-[#F8FAF7] p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-[#176B45]" />
                      <h3 className="text-sm font-bold text-[#1B2921]">
                        Agenda Kegiatan Desa
                      </h3>
                    </div>
                    {agendas.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-[#C9D8CE] bg-white p-4 text-xs text-[#7B887F]">
                        Belum ada agenda kegiatan yang diterbitkan.
                      </p>
                    ) : agendas.map((ag) => (
                      <div
                        key={ag.id}
                        className="rounded-xl border border-[#E6ECE7] bg-white p-3.5 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#176B45]">
                            {ag.category}
                          </span>
                          <span className="text-[#7B887F]">
                            {formatDate(ag.eventDate)}
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-[#1B2921]">
                          {ag.title}
                        </h4>
                        <p className="text-xs text-[#7B887F]">
                          {ag.startTime} • {ag.location}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 15. Cerita Desa — Timeline */}
        {timeline.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <Reveal variant="fade-up" className="lg:col-span-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                  Cerita Desa
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2921]">
                  Jejak Perjalanan & Sejarah Desa
                </h2>
                <p className="text-sm leading-relaxed text-[#7B887F]">
                  Dari desa agraris yang tumbuh lewat gotong royong hingga
                  bertransformasi menuju pelayanan publik berbasis digital.
                </p>
              </Reveal>
              <div className="lg:col-span-8">
                <VillageTimeline items={timeline} />
              </div>
            </div>
          </section>
        )}
        {timeline.length === 0 && (
          <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <EmptyState title="Belum ada cerita desa" description="Timeline sejarah akan tampil setelah datanya ditambahkan." />
          </section>
        )}

        {historyEntries.length > 0 && (
          <section className="border-y border-[#E6ECE7] bg-white py-16">
            <div className="mx-auto max-w-7xl space-y-7 px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                    Arsip & Cerita
                  </p>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#1B2921] sm:text-3xl">
                    Menelusuri Sejarah Desa
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm text-[#7B887F]">
                    Kisah perjalanan, temuan, dan bukti sejarah yang tersimpan di desa.
                  </p>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href="/sejarah">
                    Jelajahi Sejarah <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {historyEntries.map((entry) => (
                  <Link
                    key={entry.id}
                    href={`/sejarah/${entry.category.slug}`}
                    className="group overflow-hidden rounded-2xl border border-[#E6ECE7] bg-[#F8FAF7] transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    {entry.imageUrl && (
                      <SafeImage
                        src={entry.imageUrl}
                        alt={entry.title}
                        className="h-44 w-full"
                      />
                    )}
                    <div className="space-y-2 p-4">
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="secondary">{entry.category.name}</Badge>
                        {entry.isDemoData && <Badge variant="warning">Demo</Badge>}
                      </div>
                      <h3 className="font-bold text-[#1B2921] group-hover:text-[#176B45]">
                        {entry.title}
                      </h3>
                      <p className="line-clamp-3 text-sm text-[#7B887F]">
                        {entry.description}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45]">
                        {entry.year || "Baca cerita"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
        {historyEntries.length === 0 && (
          <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <EmptyState title="Arsip sejarah masih kosong" description="Cerita dan dokumentasi sejarah akan tampil setelah diterbitkan." />
          </section>
        )}

        {/* 14. Village Gallery */}
        {gallery.length > 0 && (
          <section className="border-y border-[#E6ECE7] bg-white py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
              <Reveal variant="fade-up">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                      Dokumentasi Visual
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2921] mt-1">
                      Galeri Foto Desa
                    </h2>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/galeri">
                      Lihat Semua Galeri
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </Reveal>
              <VillageGallery items={gallery} />
            </div>
          </section>
        )}
        {gallery.length === 0 && (
          <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <EmptyState title="Galeri belum tersedia" description="Foto dan dokumentasi desa akan tampil setelah ditambahkan." />
          </section>
        )}

        {/* 12. Layanan Digital Desa */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal variant="fade-up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
                  Pelayanan Terpadu
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2921] mt-1">
                  Layanan Digital Desa
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/layanan">
                  Semua Layanan
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DIGITAL_SERVICES.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title}>
                  <Link
                    href={item.href}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-[#E6ECE7] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#176B45]/40 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#176B45] transition-colors group-hover:bg-[#176B45] group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="text-[11px] font-medium text-[#7B887F]">
                          {item.tag}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-[#1B2921] group-hover:text-[#176B45]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#7B887F]">
                        {item.description}
                      </p>
                    </div>
                    <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#176B45]">
                      Buka Layanan
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </section>

        {/* 13. Pengaduan Masyarakat CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <Reveal variant="scale-in">
            <div className="rounded-3xl bg-[#176B45] px-6 py-10 sm:px-12 sm:py-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-100">
                  Layanan Aspirasi Warga
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Punya Aspirasi atau Menemukan Masalah di Lingkungan Desa?
                </h2>
                <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
                  Sampaikan laporan dengan foto bukti dan lokasi, lalu pantau
                  proses penanganannya secara transparan menggunakan nomor tiket.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  asChild
                  size="lg"
                  className="bg-white text-[#176B45] hover:bg-emerald-50 font-semibold"
                >
                  <Link href="/pengaduan">
                    Buat Pengaduan
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:border-white"
                >
                  <Link href="/pengaduan/lacak">
                    <Search className="h-4 w-4" />
                    Lacak Laporan
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
  );
}
