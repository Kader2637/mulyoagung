"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, MapPin, Phone, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";
import { SafeImage } from "@/components/ui/safe-image";
import { formatDate } from "@/lib/utils";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { ImageUploadField } from "@/components/admin/image-upload-field";

interface ComplaintRow {
  id: string;
  ticketNumber: string;
  reporterName: string;
  reporterPhone: string;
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

export default function AdminPengaduanPage() {
  const [complaints, setComplaints] = useState<ComplaintRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [selected, setSelected] = useState<ComplaintRow | null>(null);
  const [status, setStatus] = useState("DIPROSES");
  const [note, setNote] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/complaints");
      const data = await res.json();
      setComplaints(data.complaints || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/complaints")
      .then((r) => r.json())
      .then((d) => setComplaints(d.complaints || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    if (status === "DITOLAK" && note.trim().length < 5) {
      toast.error("Alasan penolakan minimal 5 karakter");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/complaints/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, note, photoUrl: photoUrl || null }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal memperbarui pengaduan");
        return;
      }
      toast.success(`Tiket ${selected.ticketNumber} diperbarui ke ${status}`);
      setNote("");
      setPhotoUrl("");
      setSelected(data.complaint);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  const filtered =
    filter === "ALL"
      ? complaints
      : complaints.filter((c) => c.status === filter);
  const { page, pageCount, pageItems, setPage } = usePagination(filtered);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1B2921]">
          Pengaduan Masyarakat
        </h1>
        <p className="text-sm text-[#7B887F]">
          Tinjau laporan masuk, perbarui status, dan catat tindak lanjut
          perangkat desa.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", "MENUNGGU", "DIPROSES", "SELESAI", "DITOLAK"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              filter === st
                ? "bg-[#176B45] text-white"
                : "bg-white border border-[#E6ECE7] text-[#1B2921]"
            }`}
          >
            {st === "ALL" ? `Semua (${complaints.length})` : st}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3">
          {loading ? (
            <div className="rounded-2xl border border-[#E6ECE7] bg-white p-8 text-center text-sm text-[#7B887F]">
              Memuat laporan...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#E6ECE7] bg-white p-8 text-center text-sm text-[#7B887F]">
              Tidak ada laporan pada filter ini.
            </div>
          ) : (
            <>
              {pageItems.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelected(c);
                    setStatus(c.status);
                    setPhotoUrl("");
                  }}
                  className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    selected?.id === c.id
                      ? "border-[#176B45] bg-[#EAF5EF]/50"
                      : "border-[#E6ECE7] bg-white hover:border-[#176B45]/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-[#176B45]">
                      {c.ticketNumber}
                    </span>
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
                  <h3 className="font-semibold text-sm text-[#1B2921]">
                    {c.title}
                  </h3>
                  <p className="text-xs text-[#7B887F] mt-1">
                    {c.category.name} • {c.reporterName} •{" "}
                    {formatDate(c.createdAt)}
                  </p>
                </button>
              ))}
              <Pagination
                page={page}
                pageCount={pageCount}
                totalItems={filtered.length}
                onPageChange={setPage}
              />
            </>
          )}
        </div>

        <div className="lg:col-span-6">
          {selected ? (
            <div className="sticky top-24 rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-5">
              <div className="border-b border-[#E6ECE7] pb-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-[#176B45]">
                    {selected.ticketNumber}
                  </span>
                  <Badge>{selected.category.name}</Badge>
                </div>
                <h2 className="text-lg font-bold text-[#1B2921]">
                  {selected.title}
                </h2>
                <div className="flex flex-wrap gap-4 text-xs text-[#7B887F]">
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5" />
                    {selected.reporterName}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" />
                    {selected.reporterPhone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {selected.locationText}
                  </span>
                </div>
              </div>

              <p className="text-sm text-[#1B2921]/90 leading-relaxed">
                {selected.description}
              </p>

              {selected.photoUrl && (
                <div className="overflow-hidden rounded-xl border border-[#E6ECE7]">
                  <SafeImage
                    src={selected.photoUrl}
                    alt="Foto bukti"
                    className="h-48 w-full object-cover"
                  />
                </div>
              )}

              {selected.updates.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-[#1B2921]">Riwayat tindak lanjut</h3>
                  {selected.updates.map((update) => (
                    <div key={update.id} className="space-y-2 rounded-xl border border-[#E6ECE7] p-3">
                      <div className="flex items-center justify-between gap-3">
                        <Badge>{update.status}</Badge>
                        <span className="text-xs text-[#7B887F]">{formatDate(update.createdAt, true)}</span>
                      </div>
                      <p className="text-sm text-[#526158]">{update.note}</p>
                      {update.photoUrl && (
                        <SafeImage
                          src={update.photoUrl}
                          alt="Foto bukti tindak lanjut"
                          className="h-36 w-full rounded-lg object-cover"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={handleUpdate}
                className="space-y-3 rounded-xl border border-[#E6ECE7] bg-[#F8FAF7] p-4"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
                  Perbarui Status & Tindak Lanjut
                </p>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-[#E6ECE7] bg-white px-3 text-sm"
                >
                  <option value="MENUNGGU">MENUNGGU</option>
                  <option value="DIPROSES">DIPROSES</option>
                  <option value="SELESAI">SELESAI</option>
                  <option value="DITOLAK">DITOLAK</option>
                </select>
                <Textarea
                  required
                  rows={2}
                  placeholder="Tulis catatan tindak lanjut yang akan dilihat warga saat melacak tiket..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <ImageUploadField
                  label="Foto bukti tindak lanjut (opsional)"
                  value={photoUrl}
                  onChange={setPhotoUrl}
                />
                <Button type="submit" size="sm" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Simpan Tindak Lanjut
                </Button>
              </form>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E6ECE7] bg-white p-10 text-center text-sm text-[#7B887F]">
              Pilih salah satu laporan di sebelah kiri untuk melihat detail dan
              memproses tindak lanjut.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
