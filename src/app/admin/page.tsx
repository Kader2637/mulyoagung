import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AnimatedCounter, Reveal } from "@/components/motion/primitives";
import { formatDate } from "@/lib/utils";
import {
  Activity,
  ArrowRight,
  FileText,
  MapPin,
  MessageSquareWarning,
  Newspaper,
  Store,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireFeatureSession("dashboard");
  if (!session) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-sm text-amber-900">
        Fitur dashboard sedang dinonaktifkan untuk role Anda.
      </div>
    );
  }

  const [
    newsCount,
    umkmCount,
    locationCount,
    complaints,
    serviceRequests,
    activityLogs,
  ] = await Promise.all([
    prisma.news.count(),
    prisma.umkm.count(),
    prisma.villageLocation.count(),
    prisma.complaint.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.serviceRequest.findMany({
      include: { service: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.activityLog.findMany({
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const statusCounts = {
    MENUNGGU: complaints.filter((c) => c.status === "MENUNGGU").length,
    DIPROSES: complaints.filter((c) => c.status === "DIPROSES").length,
    SELESAI: complaints.filter((c) => c.status === "SELESAI").length,
    DITOLAK: complaints.filter((c) => c.status === "DITOLAK").length,
  };

  const totalComplaints = complaints.length || 1;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">
            Ringkasan Dashboard
          </h1>
          <p className="text-sm text-[#7B887F]">
            Pantau laporan masuk, pengajuan layanan, konten publik, dan
            aktivitas perangkat desa.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/admin/pengaduan">
            Kelola Pengaduan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-5">
          <div className="flex items-center justify-between text-[#176B45]">
            <MessageSquareWarning className="h-5 w-5" />
            <span className="text-xs font-medium text-[#7B887F]">Total</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#1B2921]">
            <AnimatedCounter value={complaints.length} />
          </p>
          <p className="text-xs text-[#7B887F]">Laporan Pengaduan</p>
        </div>

        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-5">
          <div className="flex items-center justify-between text-[#176B45]">
            <Store className="h-5 w-5" />
            <span className="text-xs font-medium text-[#7B887F]">Aktif</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#1B2921]">
            <AnimatedCounter value={umkmCount} />
          </p>
          <p className="text-xs text-[#7B887F]">UMKM Terdaftar</p>
        </div>

        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-5">
          <div className="flex items-center justify-between text-[#176B45]">
            <Newspaper className="h-5 w-5" />
            <span className="text-xs font-medium text-[#7B887F]">Artikel</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#1B2921]">
            <AnimatedCounter value={newsCount} />
          </p>
          <p className="text-xs text-[#7B887F]">Berita Desa</p>
        </div>

        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-5">
          <div className="flex items-center justify-between text-[#176B45]">
            <MapPin className="h-5 w-5" />
            <span className="text-xs font-medium text-[#7B887F]">Peta</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-[#1B2921]">
            <AnimatedCounter value={locationCount} />
          </p>
          <p className="text-xs text-[#7B887F]">Titik Lokasi</p>
        </div>
      </div>

      {/* Grafik Laporan Pengaduan & Aktivitas Terbaru */}
      <Reveal variant="fade-up">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1B2921]">
              Grafik Status Laporan Pengaduan
            </h2>
            <span className="text-xs text-[#7B887F]">
              Total {complaints.length} laporan
            </span>
          </div>

          <div className="space-y-4">
            {[
              {
                label: "Menunggu Tinjauan",
                count: statusCounts.MENUNGGU,
                color: "bg-amber-500",
              },
              {
                label: "Sedang Diproses",
                count: statusCounts.DIPROSES,
                color: "bg-sky-500",
              },
              {
                label: "Selesai Ditangani",
                count: statusCounts.SELESAI,
                color: "bg-[#176B45]",
              },
              {
                label: "Ditolak",
                count: statusCounts.DITOLAK,
                color: "bg-red-500",
              },
            ].map((bar) => {
              const pct = Math.round((bar.count / totalComplaints) * 100);
              return (
                <div key={bar.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#1B2921]">
                      {bar.label}
                    </span>
                    <span className="text-[#7B887F]">
                      {bar.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F8FAF7] border border-[#E6ECE7]">
                    <div
                      className={`h-full rounded-full ${bar.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#176B45]" />
            <h2 className="text-base font-bold text-[#1B2921]">
              Aktivitas Terbaru
            </h2>
          </div>

          <div className="space-y-3">
            {activityLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-[#E6ECE7] bg-[#F8FAF7] p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#176B45]">
                    {log.action}
                  </span>
                  <span className="text-[#7B887F]">
                    {formatDate(log.createdAt, true)}
                  </span>
                </div>
                <p className="text-[#1B2921]">{log.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      </Reveal>

      {/* Daftar Laporan Masuk & Status Pelayanan */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1B2921]">
              Laporan Pengaduan Terbaru
            </h2>
            <Link
              href="/admin/pengaduan"
              className="text-xs font-semibold text-[#176B45] hover:underline"
            >
              Lihat Semua
            </Link>
          </div>
          <div className="space-y-3">
            {complaints.slice(0, 5).map((c) => (
              <div
                key={c.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E6ECE7] p-3.5"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#176B45]">
                      {c.ticketNumber}
                    </span>
                    <span className="text-xs text-[#7B887F]">
                      • {c.category.name}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#1B2921] truncate">
                    {c.title}
                  </p>
                  <p className="text-xs text-[#7B887F]">
                    Pelapor: {c.reporterName}
                  </p>
                </div>
                <Badge
                  variant={
                    c.status === "SELESAI"
                      ? "success"
                      : c.status === "DIPROSES"
                      ? "info"
                      : c.status === "DITOLAK"
                      ? "destructive"
                      : "warning"
                  }
                >
                  {c.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#176B45]" />
              <h2 className="text-base font-bold text-[#1B2921]">
                Status Pengajuan Layanan Awal
              </h2>
            </div>
            <Link
              href="/admin/layanan"
              className="text-xs font-semibold text-[#176B45] hover:underline"
            >
              Kelola
            </Link>
          </div>
          {serviceRequests.length === 0 ? (
            <p className="text-xs text-[#7B887F] py-6 text-center">
              Belum ada pengajuan awal layanan administrasi.
            </p>
          ) : (
            <div className="space-y-3">
              {serviceRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E6ECE7] p-3.5"
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-[#176B45]">
                      {req.requestCode}
                    </p>
                    <p className="text-sm font-semibold text-[#1B2921]">
                      {req.applicantName}
                    </p>
                    <p className="text-xs text-[#7B887F]">{req.service.title}</p>
                  </div>
                  <Badge variant="secondary">{req.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
