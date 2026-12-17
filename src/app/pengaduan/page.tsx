import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHero } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
import { ComplaintForm } from "@/components/complaints/complaint-form";
import {
  CheckCircle2,
  Clock,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PengaduanPage() {
  const [profile, categories] = await Promise.all([
    prisma.villageProfile.findFirst(),
    prisma.complaintCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <main className="flex-1">
      <PageHero
        badge="Civic Reporting Platform"
        title="Pengaduan & Aspirasi Masyarakat"
        description="Laporkan permasalahan infrastruktur, kebersihan, lingkungan, atau pelayanan publik dengan bukti foto, titik lokasi, dan pelacakan tiket transparan."
        breadcrumbLabel="Pengaduan"
        backgroundImage="/images/hero-berita.jpg"
        focalClass="object-bottom"
        rightSlot={
          <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
              Sudah Memiliki Nomor Tiket?
            </p>
            <p className="text-xs text-emerald-100/80">
              Pantau progres tindak lanjut laporan Anda secara langsung.
            </p>
            <Button
              asChild
              size="sm"
              className="w-full rounded-full bg-white text-[#176B45] hover:bg-emerald-50 font-semibold"
            >
              <Link href="/pengaduan/lacak">
                <Search className="h-4 w-4" />
                Lacak Status Tiket Laporan
              </Link>
            </Button>
          </div>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left 4-Col: Tracking Shortcut, Workflow & Privacy */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-[#E6ECE7] bg-white p-6 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#176B45]">
                Alur Penanganan Laporan
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700 shrink-0">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1B2921]">
                      1. Diterima & Diverifikasi
                    </p>
                    <p className="text-xs text-[#7B887F]">
                      Laporan masuk dan langsung diberikan nomor tiket resmi.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700 shrink-0">
                    <Wrench className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1B2921]">
                      2. Diproses Petugas Desa
                    </p>
                    <p className="text-xs text-[#7B887F]">
                      Perangkat desa meninjau lokasi dan mencatat tindak lanjut.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-[#176B45] shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1B2921]">
                      3. Selesai Ditangani
                    </p>
                    <p className="text-xs text-[#7B887F]">
                      Status diperbarui dan dapat dilihat di riwayat tiket.
                    </p>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-[#E6ECE7] text-xs text-[#7B887F]">
                Tiket demo:{" "}
                <Link
                  href="/pengaduan/lacak?ticket=DC-2026-0001"
                  className="font-mono font-semibold text-[#176B45] hover:underline"
                >
                  DC-2026-0001
                </Link>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-[#E6ECE7] bg-white p-4 text-xs text-[#7B887F]">
              <ShieldCheck className="h-5 w-5 text-[#176B45] shrink-0 mt-0.5" />
              <span>
                Privasi terjamin: nama, nomor HP, dan email pelapor tidak
                ditampilkan pada halaman pelacakan publik.
              </span>
            </div>
          </aside>

          {/* Right 8-Col: Interactive Form */}
          <div className="lg:col-span-8">
            <ComplaintForm
              categories={categories}
              defaultCenter={[
                profile?.latitude ?? -6.914744,
                profile?.longitude ?? 107.717613,
              ]}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
