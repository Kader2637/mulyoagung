"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  FileCheck2,
  FileText,
  MessageSquareWarning,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PortalBarChart } from "@/components/portal/portal-bar-chart";
import type { SessionPayload } from "@/lib/auth";

type CitizenData = {
  complaints: Array<{
    id: string;
    ticketNumber: string;
    title: string;
    status: string;
    createdAt: string;
  }>;
  requests: Array<{
    id: string;
    requestCode: string;
    status: string;
    service: { title: string };
    createdAt: string;
  }>;
  access: {
    complaints: boolean;
    requests: boolean;
  };
};

function SummaryCard({
  label,
  value,
  icon: Icon,
  href,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-[#E6ECE7] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#176B45]/30 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[#7B887F]">{label}</p>
          <p className="mt-2 text-2xl font-bold text-[#1B2921]">{value}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#176B45]">
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#176B45]">
        Buka detail
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

export function MasyarakatDashboard({
  session,
}: {
  session: SessionPayload;
}) {
  const [data, setData] = useState<CitizenData>({
    complaints: [],
    requests: [],
    access: { complaints: false, requests: false },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [complaintsRes, requestsRes] = await Promise.all([
          fetch("/api/account/complaints"),
          fetch("/api/account/services"),
        ]);
        const [complaintsData, requestsData] = await Promise.all([
          complaintsRes.json(),
          requestsRes.json(),
        ]);
        for (const response of [complaintsRes, requestsRes]) {
          if (!response.ok && response.status !== 403) {
            throw new Error("Gagal memuat riwayat akun");
          }
        }
        setData({
          complaints: complaintsRes.ok ? complaintsData.complaints : [],
          requests: requestsRes.ok ? requestsData.requests : [],
          access: {
            complaints: complaintsRes.ok,
            requests: requestsRes.ok,
          },
        });
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Gagal memuat data akun");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1E14] via-[#11462E] to-[#176B45] p-6 text-white shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-200">
          Dashboard Masyarakat
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Halo, {session.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/75">
          Ajukan surat, pantau status permohonan, dan lihat tindak lanjut
          pengaduan Anda dari satu tempat.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            asChild
            className="rounded-xl bg-white text-[#176B45] hover:bg-emerald-50"
          >
            <Link href="/layanan">
              <FileText className="h-4 w-4" />
              Ajukan layanan
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/15 hover:text-white"
          >
            <Link href="/pengaduan">
              <MessageSquareWarning className="h-4 w-4" />
              Buat pengaduan
            </Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          label="Pengajuan surat"
          value={
            loading
              ? "…"
              : data.access.requests
                ? String(data.requests.length)
                : "Nonaktif"
          }
          icon={FileCheck2}
          href="/masyarakat/pengajuan"
        />
        <SummaryCard
          label="Pengaduan"
          value={
            loading
              ? "…"
              : data.access.complaints
                ? String(data.complaints.length)
                : "Nonaktif"
          }
          icon={MessageSquareWarning}
          href="/masyarakat/pengaduan"
        />
        <SummaryCard
          label="Profil akun"
          value="Kelola"
          icon={UserRound}
          href="/masyarakat/profil"
        />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <PortalBarChart
          title="Status pengajuan surat"
          description="Jumlah pengajuan surat yang diproses dan selesai."
          loading={loading}
          items={[
            {
              label: "Diproses",
              value: data.requests.filter(
                (item) => !["SELESAI", "DITOLAK"].includes(item.status)
              ).length,
              color: "bg-sky-500",
            },
            {
              label: "Selesai",
              value: data.requests.filter((item) => item.status === "SELESAI").length,
              color: "bg-emerald-600",
            },
          ]}
        />
        <PortalBarChart
          title="Status pengaduan"
          description="Jumlah pengaduan yang sedang diproses dan selesai."
          loading={loading}
          items={[
            {
              label: "Diproses",
              value: data.complaints.filter((item) => item.status === "DIPROSES").length,
              color: "bg-amber-500",
            },
            {
              label: "Selesai",
              value: data.complaints.filter((item) => item.status === "SELESAI").length,
              color: "bg-[#176B45]",
            },
          ]}
        />
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-8 text-center text-sm text-[#7B887F]">
          Memuat dashboard Anda…
        </div>
      ) : (
        <div className="grid items-stretch gap-5 xl:grid-cols-2">
          <section className="h-full rounded-2xl border border-[#E6ECE7] bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-[#1B2921]">Pengajuan terbaru</h2>
                <p className="mt-1 text-xs text-[#7B887F]">
                  Pantau proses surat dan layanan yang Anda ajukan.
                </p>
              </div>
              <Link
                href="/masyarakat/pengajuan"
                className="shrink-0 text-xs font-semibold text-[#176B45] hover:underline"
              >
                Lihat semua
              </Link>
            </div>
            {!data.access.requests ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Fitur riwayat layanan sedang dinonaktifkan oleh pengelola desa.
              </p>
            ) : data.requests.length ? (
              <div className="divide-y divide-[#EDF1EE]">
                {data.requests.slice(0, 3).map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1B2921]">
                        {item.service.title}
                      </p>
                      <p className="mt-1 text-xs text-[#7B887F]">
                        {item.requestCode} ·{" "}
                        {new Date(item.createdAt).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#EAF5EF] px-3 py-1 text-xs font-semibold text-[#176B45]">
                      {item.status.replace(/_/g, " ")}
                    </span>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#D5E0D7] bg-[#F8FAF7] p-5 text-center">
                <p className="text-sm font-semibold text-[#34463A]">
                  Belum ada pengajuan
                </p>
                <p className="mt-1 text-xs text-[#7B887F]">
                  Pengajuan surat akan muncul di sini setelah dikirim.
                </p>
                <Link
                  href="/layanan"
                  className="mt-3 inline-flex text-xs font-semibold text-[#176B45] hover:underline"
                >
                  Pilih layanan surat
                </Link>
              </div>
            )}
          </section>

          <section className="h-full rounded-2xl border border-[#E6ECE7] bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-[#1B2921]">Pengaduan terbaru</h2>
                <p className="mt-1 text-xs text-[#7B887F]">
                  Lihat nomor tiket dan status tindak lanjut laporan.
                </p>
              </div>
              <Link
                href="/masyarakat/pengaduan"
                className="shrink-0 text-xs font-semibold text-[#176B45] hover:underline"
              >
                Lihat semua
              </Link>
            </div>
            {!data.access.complaints ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Fitur riwayat pengaduan akun sedang dinonaktifkan. Formulir
                pengaduan publik tetap tersedia.
              </p>
            ) : data.complaints.length ? (
              <div className="divide-y divide-[#EDF1EE]">
                {data.complaints.slice(0, 3).map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1B2921]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-[#7B887F]">
                        {item.ticketNumber} ·{" "}
                        {new Date(item.createdAt).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#F2F5F2] px-3 py-1 text-xs font-semibold text-[#58665D]">
                      {item.status.replace(/_/g, " ")}
                    </span>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#D5E0D7] bg-[#F8FAF7] p-5 text-center">
                <p className="text-sm font-semibold text-[#34463A]">
                  Belum ada pengaduan
                </p>
                <p className="mt-1 text-xs text-[#7B887F]">
                  Laporan yang Anda kirim akan tercatat di bagian ini.
                </p>
                <Link
                  href="/pengaduan"
                  className="mt-3 inline-flex text-xs font-semibold text-[#176B45] hover:underline"
                >
                  Buat pengaduan publik
                </Link>
              </div>
            )}
          </section>

        </div>
      )}
    </div>
  );
}
