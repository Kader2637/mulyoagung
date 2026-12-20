"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Search,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { formatDate } from "@/lib/utils";

interface TrackedComplaint {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  locationText: string;
  photoUrl: string | null;
  status: string;
  createdAt: string;
  category: { name: string };
  updates: {
    id: string;
    status: string;
    note: string;
    photoUrl: string | null;
    createdAt: string;
    updatedBy: { name: string } | null;
  }[];
}

const STATUS_META: Record<
  string,
  {
    label: string;
    variant: "warning" | "info" | "success" | "destructive";
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  MENUNGGU: { label: "Menunggu", variant: "warning", icon: Clock },
  DIPROSES: { label: "Diproses", variant: "info", icon: AlertCircle },
  SELESAI: { label: "Selesai", variant: "success", icon: CheckCircle2 },
  DITOLAK: { label: "Ditolak", variant: "destructive", icon: XCircle },
};

export function ComplaintTracker({
  initialTicket = "",
}: {
  initialTicket?: string;
}) {
  const [ticket, setTicket] = useState(initialTicket);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackedComplaint | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function searchTicket(code: string) {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      toast.error("Masukkan nomor tiket laporan");
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/complaints/track?ticket=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setErrorMsg(data.error || "Tiket tidak ditemukan");
        return;
      }
      setResult(data.complaint);
    } catch {
      setErrorMsg("Gagal terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const clean = initialTicket.trim().toUpperCase();
    if (!clean) return;
    fetch(`/api/complaints/track?ticket=${encodeURIComponent(clean)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setResult(null);
          setErrorMsg(data.error || "Tiket tidak ditemukan");
          return;
        }
        setErrorMsg(null);
        setResult(data.complaint);
      })
      .catch(() => setErrorMsg("Gagal terhubung ke server"));
  }, [initialTicket]);

  const statusInfo = result
    ? STATUS_META[result.status] || STATUS_META.MENUNGGU
    : null;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#E6ECE7] bg-white p-6 sm:p-8 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            searchTicket(ticket);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <Input
            placeholder="Masukkan nomor tiket (contoh: DC-2026-0001)"
            value={ticket}
            onChange={(e) => setTicket(e.target.value.toUpperCase())}
            className="font-mono uppercase"
          />
          <Button type="submit" size="lg" disabled={loading} className="shrink-0">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Cek Status
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B887F]">
          <span>Contoh tiket demo:</span>
          {["DC-2026-0001", "DC-2026-0002"].map((demo) => (
            <button
              key={demo}
              type="button"
              onClick={() => {
                setTicket(demo);
                searchTicket(demo);
              }}
              className="rounded-lg border border-[#E6ECE7] bg-[#F8FAF7] px-2.5 py-1 font-mono font-medium text-[#176B45] hover:bg-[#EAF5EF] cursor-pointer"
            >
              {demo}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {result && statusInfo && (
        <div className="rounded-3xl border border-[#E6ECE7] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6ECE7] pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-[#176B45]">
                  {result.ticketNumber}
                </span>
                <Badge variant="secondary">{result.category.name}</Badge>
              </div>
              <h2 className="text-xl font-bold text-[#1B2921]">
                {result.title}
              </h2>
              <p className="text-xs text-[#7B887F] flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#176B45]" />
                {result.locationText} • Dikirim {formatDate(result.createdAt, true)}
              </p>
            </div>

            <Badge variant={statusInfo.variant} className="px-3.5 py-1.5 text-xs">
              <statusInfo.icon className="h-3.5 w-3.5" />
              {statusInfo.label}
            </Badge>
          </div>

          <p className="text-sm leading-relaxed text-[#1B2921]/85">
            {result.description}
          </p>

          {result.photoUrl && (
            <div className="overflow-hidden rounded-2xl border border-[#E6ECE7] max-w-md">
              <SafeImage
                src={result.photoUrl}
                alt="Foto bukti laporan"
                className="w-full h-56 object-cover"
              />
            </div>
          )}

          {/* Visual Status Progress */}
          {result.status !== "DITOLAK" && (
            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#E6ECE7] bg-[#F8FAF7] p-3">
              {[
                { key: "MENUNGGU", label: "1. Diterima" },
                { key: "DIPROSES", label: "2. Diproses" },
                { key: "SELESAI", label: "3. Selesai" },
              ].map((step, i) => {
                const order = { MENUNGGU: 0, DIPROSES: 1, SELESAI: 2 } as Record<
                  string,
                  number
                >;
                const currentIdx = order[result.status] ?? 0;
                const done = i <= currentIdx;
                return (
                  <div
                    key={step.key}
                    className={`rounded-xl px-3 py-2 text-center text-xs font-semibold transition-colors ${
                      done
                        ? "bg-[#176B45] text-white"
                        : "bg-white text-[#7B887F] border border-[#E6ECE7]"
                    }`}
                  >
                    {step.label}
                  </div>
                );
              })}
            </div>
          )}

          {/* Timeline */}
          <div className="space-y-4 pt-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#176B45]">
              Riwayat Tindak Lanjut
            </h3>
            <div className="space-y-4 border-l-2 border-[#E6ECE7] pl-5 ml-2">
              {result.updates.map((upd) => {
                const uMeta = STATUS_META[upd.status] || STATUS_META.MENUNGGU;
                return (
                  <div key={upd.id} className="relative space-y-1">
                    <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-[#176B45] ring-4 ring-white" />
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={uMeta.variant} className="text-[11px]">
                        {uMeta.label}
                      </Badge>
                      <span className="text-xs text-[#7B887F]">
                        {formatDate(upd.createdAt, true)}
                      </span>
                      {upd.updatedBy && (
                        <span className="text-xs text-[#7B887F]">
                          • oleh {upd.updatedBy.name}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#1B2921]">{upd.note}</p>
                    {upd.photoUrl && (
                      <SafeImage
                        src={upd.photoUrl}
                        alt="Foto bukti tindak lanjut"
                        className="mt-2 h-40 w-full rounded-xl object-cover"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
