import Link from "next/link";
import { ArrowRight, MessageSquareWarning, Search } from "lucide-react";
import { requireRoleFeatureSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const statusLabels: Record<string, string> = {
  MENUNGGU: "Menunggu",
  DIPROSES: "Sedang diproses",
  SELESAI: "Selesai",
  DITOLAK: "Ditolak",
};

export default async function PengaduanMasyarakatPage() {
  const session = await requireRoleFeatureSession(
    "citizen-complaints",
    ["MASYARAKAT"]
  );
  if (!session) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Riwayat pengaduan akun sedang dinonaktifkan. Formulir pengaduan publik
        tetap tersedia tanpa masuk.
      </div>
    );
  }

  const complaints = await prisma.complaint.findMany({
    where: { reporterUserId: session.userId },
    select: {
      id: true,
      ticketNumber: true,
      title: true,
      status: true,
      locationText: true,
      createdAt: true,
      category: { select: { name: true } },
      updates: {
        select: { status: true, note: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#176B45]">
            Aspirasi warga
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#1B2921]">
            Pengaduan Saya
          </h1>
          <p className="mt-2 text-sm text-[#7B887F]">
            Riwayat dan tindak lanjut pengaduan yang dikirim dari akun ini.
          </p>
        </div>
        <Link
          href="/pengaduan"
          className="inline-flex items-center gap-2 rounded-xl bg-[#176B45] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#135838]"
        >
          <MessageSquareWarning className="h-4 w-4" />
          Buat pengaduan
        </Link>
      </header>

      {complaints.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[#D5E0D7] bg-white p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF5EF] text-[#176B45]">
            <MessageSquareWarning className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-bold text-[#1B2921]">
            Belum ada pengaduan tertaut
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#7B887F]">
            Pengaduan tetap dapat dikirim tanpa masuk. Jika dikirim dari akun
            ini, riwayatnya akan tampil di sini.
          </p>
          <Link
            href="/pengaduan"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#176B45] hover:underline"
          >
            Buka formulir pengaduan publik{" "}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      ) : (
        <div className="space-y-4">
          {complaints.map((complaint) => (
            <article
              key={complaint.id}
              className="rounded-2xl border border-[#E6ECE7] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#176B45]">
                    {complaint.ticketNumber} · {complaint.category.name}
                  </p>
                  <h2 className="mt-1 font-bold text-[#1B2921]">
                    {complaint.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#7B887F]">
                    {complaint.locationText} ·{" "}
                    {complaint.createdAt.toLocaleDateString("id-ID")}
                  </p>
                </div>
                <span className="rounded-full bg-[#F2F5F2] px-3 py-1.5 text-xs font-semibold text-[#58665D]">
                  {statusLabels[complaint.status] ||
                    complaint.status.replace(/_/g, " ")}
                </span>
              </div>
              {complaint.updates[0] && (
                <p className="mt-4 rounded-xl bg-[#F8FAF7] p-3 text-sm text-[#58665D]">
                  Pembaruan: {complaint.updates[0].note}
                </p>
              )}
              <Link
                href={`/pengaduan/lacak?ticket=${encodeURIComponent(
                  complaint.ticketNumber
                )}`}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B45] hover:underline"
              >
                <Search className="h-3.5 w-3.5" />
                Lihat pelacakan tiket
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
