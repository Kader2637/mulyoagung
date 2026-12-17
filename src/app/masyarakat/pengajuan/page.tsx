import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { requireRoleFeatureSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const statusLabels: Record<string, string> = {
  MENUNGGU_VERIFIKASI: "Menunggu verifikasi",
  DIPROSES: "Sedang diproses",
  SELESAI: "Selesai",
  DITOLAK: "Perlu perbaikan",
};

export default async function PengajuanMasyarakatPage() {
  const session = await requireRoleFeatureSession(
    "citizen-services",
    ["MASYARAKAT"]
  );
  if (!session) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Fitur pelacakan pengajuan sedang dinonaktifkan. Hubungi pengelola desa
        untuk mendapatkan bantuan.
      </div>
    );
  }

  const requests = await prisma.serviceRequest.findMany({
    where: { applicantUserId: session.userId },
    select: {
      id: true,
      requestCode: true,
      status: true,
      notes: true,
      officerNote: true,
      createdAt: true,
      service: { select: { title: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#176B45]">
            Pelayanan
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#1B2921]">
            Lacak Pengajuan Surat
          </h1>
          <p className="mt-2 text-sm text-[#7B887F]">
            Pantau status, kode permohonan, dan catatan dari perangkat desa.
          </p>
        </div>
        <Link
          href="/layanan"
          className="inline-flex items-center gap-2 rounded-xl bg-[#176B45] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#135838]"
        >
          <FileText className="h-4 w-4" />
          Ajukan surat
        </Link>
      </header>

      {requests.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[#D5E0D7] bg-white p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF5EF] text-[#176B45]">
            <FileText className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-bold text-[#1B2921]">
            Belum ada pengajuan surat
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#7B887F]">
            Setelah mengirim formulir layanan, kode dan perkembangan
            pengajuannya akan muncul di halaman ini.
          </p>
          <Link
            href="/layanan"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#176B45] hover:underline"
          >
            Pilih layanan desa <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <article
              key={request.id}
              className="rounded-2xl border border-[#E6ECE7] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#176B45]">
                    {request.requestCode}
                  </p>
                  <h2 className="mt-1 font-bold text-[#1B2921]">
                    {request.service.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#7B887F]">
                    Diajukan{" "}
                    {request.createdAt.toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <span className="rounded-full bg-[#EAF5EF] px-3 py-1.5 text-xs font-semibold text-[#176B45]">
                  {statusLabels[request.status] || request.status.replace(/_/g, " ")}
                </span>
              </div>
              {request.notes && (
                <p className="mt-4 rounded-xl bg-[#F8FAF7] p-3 text-sm text-[#58665D]">
                  Keperluan: {request.notes}
                </p>
              )}
              {request.officerNote && (
                <p className="mt-3 rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-900">
                  Catatan perangkat desa: {request.officerNote}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
