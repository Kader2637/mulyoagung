import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHero } from "@/components/layout/page-hero";
import { ServicesPortal } from "@/components/services/services-portal";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/primitives";
import {
  Info,
  MessageSquareWarning,
  Phone,
  Store,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    num: "01",
    title: "Pilih Layanan",
    desc: "Temukan jenis surat atau informasi administrasi yang dibutuhkan.",
  },
  {
    num: "02",
    title: "Cek Persyaratan",
    desc: "Pastikan KTP, KK, dan pengantar RT/RW sudah lengkap.",
  },
  {
    num: "03",
    title: "Pengajuan Awal",
    desc: "Kirim formulir awal untuk mempercepat antrean loket desa.",
  },
  {
    num: "04",
    title: "Verifikasi & Ambil",
    desc: "Perangkat desa memverifikasi berkas dan menerbitkan surat resmi.",
  },
];

export default async function LayananPage() {
  const [profile, services] = await Promise.all([
    prisma.villageProfile.findFirst(),
    prisma.publicService.findMany({
      where: { isActive: true },
      include: { requirements: { orderBy: { displayOrder: "asc" } } },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <main className="flex-1">
      <PageHero
        badge="Portal Pelayanan Publik Digital"
        title="Layanan Administrasi & Informasi Desa"
        description="Persyaratan jelas, prosedur transparan, tanpa biaya tambahan, serta pengajuan awal terintegrasi dengan perangkat desa."
        breadcrumbLabel="Layanan"
        backgroundImage="/images/hero-profil.jpg"
        focalClass="object-bottom"
        rightSlot={
          <div className="rounded-2xl border border-white/20 bg-black/30 backdrop-blur-md p-5 text-xs space-y-2">
            <p className="font-semibold text-emerald-200 uppercase tracking-wider">
              Loket Kantor {profile?.villageName || "Desa Mulyo Agung"}
            </p>
            <p className="text-white/95 flex items-center gap-2 text-sm font-medium">
              <Phone className="h-4 w-4 text-emerald-300" />
              {profile?.phone || "(022) 7801-234"}
            </p>
            <p className="text-white/75">
              Senin – Jumat • 08.00 – 15.00 WIB
            </p>
          </div>
        }
      />

      {/* Main Portal Directory */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map((st) => (
            <StaggerItem key={st.num}>
              <div className="h-full rounded-2xl border border-[#E6ECE7] bg-white p-5 flex items-start gap-3.5">
                <span className="font-mono text-xs font-bold text-white bg-[#176B45] px-2.5 py-1 rounded-lg shrink-0">
                  {st.num}
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#1B2921]">{st.title}</h2>
                  <p className="text-xs text-[#7B887F] mt-0.5 leading-relaxed">
                    {st.desc}
                  </p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
        <div className="flex items-start gap-3 rounded-2xl border border-[#176B45]/20 bg-[#EAF5EF]/70 p-4 text-xs sm:text-sm text-[#1B2921]">
          <Info className="h-5 w-5 text-[#176B45] shrink-0 mt-0.5" />
          <p>
            <strong>Catatan Resmi:</strong> Portal {profile?.villageName || "Desa Mulyo Agung"} menyediakan informasi
            persyaratan dan <strong>pengajuan awal</strong>. Penerbitan surat
            resmi tetap melalui verifikasi dokumen fisik oleh perangkat desa di
            Kantor Desa.
          </p>
        </div>

        <ServicesPortal services={services} />

        {/* Related Citizen Services */}
        <Reveal variant="fade-up">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 pt-4">
            <Link
              href="/pengaduan"
              className="group rounded-2xl border border-[#E6ECE7] bg-white p-6 flex items-start gap-4 hover:border-[#176B45]/40 hover:shadow-sm transition-all"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#176B45] shrink-0 group-hover:bg-[#176B45] group-hover:text-white transition-colors">
                <MessageSquareWarning className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-[#1B2921]">Pengaduan Masyarakat</h3>
                <p className="mt-1 text-xs text-[#7B887F]">
                  Laporkan masalah infrastruktur atau layanan dengan tiket pelacakan.
                </p>
              </div>
            </Link>
            <Link
              href="/berita"
              className="group rounded-2xl border border-[#E6ECE7] bg-white p-6 flex items-start gap-4 hover:border-[#176B45]/40 hover:shadow-sm transition-all"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#176B45] shrink-0 group-hover:bg-[#176B45] group-hover:text-white transition-colors">
                <CalendarDays className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-[#1B2921]">Agenda & Informasi</h3>
                <p className="mt-1 text-xs text-[#7B887F]">
                  Jadwal musyawarah desa, kerja bakti, dan pengumuman resmi.
                </p>
              </div>
            </Link>
            <Link
              href="/umkm"
              className="group rounded-2xl border border-[#E6ECE7] bg-white p-6 flex items-start gap-4 hover:border-[#176B45]/40 hover:shadow-sm transition-all"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#176B45] shrink-0 group-hover:bg-[#176B45] group-hover:text-white transition-colors">
                <Store className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-[#1B2921]">Direktori UMKM</h3>
                <p className="mt-1 text-xs text-[#7B887F]">
                  Katalog produk usaha lokal warga desa dengan kontak WhatsApp.
                </p>
              </div>
            </Link>
          </div>
        </Reveal>

        <div className="flex items-center justify-center gap-2 text-xs text-[#7B887F] pt-2">
          <ShieldCheck className="h-4 w-4 text-[#176B45]" />
          <span>Data pengajuan awal Anda dijaga kerahasiaannya oleh perangkat desa.</span>
        </div>
      </section>
    </main>
  );
}
