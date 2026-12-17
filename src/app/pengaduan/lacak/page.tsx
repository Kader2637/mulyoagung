import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ComplaintTracker } from "@/components/complaints/complaint-tracker";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LacakPengaduanPage({
  searchParams,
}: {
  searchParams: Promise<{ ticket?: string }>;
}) {
  const { ticket } = await searchParams;

  return (
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/pengaduan"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7B887F] hover:text-[#176B45]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Form Pengaduan
          </Link>
          <Button asChild size="sm" variant="outline">
            <Link href="/pengaduan">Buat Laporan Baru</Link>
          </Button>
        </div>

        <div className="space-y-2">
          <Badge>Pelacakan Tiket</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1B2921]">
            Lacak Status Pengaduan
          </h1>
          <p className="text-sm text-[#7B887F]">
            Masukkan nomor tiket yang Anda terima saat mengirim pengaduan untuk
            melihat progres penanganan oleh perangkat desa.
          </p>
        </div>

        <ComplaintTracker initialTicket={ticket || ""} />
      </main>
  );
}
