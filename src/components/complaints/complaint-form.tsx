"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  CheckCircle2,
  Loader2,
  MapPin,
  Search,
  Send,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { VillageMapClient } from "@/components/map/village-map-client";

interface CategoryOption {
  id: string;
  name: string;
}

const MAX_IMAGE_SIZE = 25 * 1024 * 1024;

export function ComplaintForm({
  categories,
  defaultCenter,
}: {
  categories: CategoryOption[];
  defaultCenter: [number, number];
}) {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [ticketResult, setTicketResult] = useState<string | null>(null);
  const [coords, setCoords] = useState<[number, number] | null>(null);
  const [form, setForm] = useState({
    reporterName: "",
    reporterPhone: "",
    reporterEmail: "",
    categoryId: categories[0]?.id || "",
    title: "",
    description: "",
    locationText: "",
    photoUrl: "",
  });

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.currentTarget.value = "";
    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Ukuran foto sebelum kompresi maksimal 25 MB");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "x-upload-purpose": "complaint-evidence" },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal mengunggah foto");
        return;
      }
      setForm((prev) => ({ ...prev, photoUrl: data.url }));
      toast.success("Foto bukti berhasil diunggah");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengunggah foto");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          latitude: coords ? coords[0] : null,
          longitude: coords ? coords[1] : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal mengirim pengaduan");
        return;
      }
      setTicketResult(data.complaint.ticketNumber);
      toast.success("Pengaduan berhasil dikirim!");
      setForm({
        reporterName: "",
        reporterPhone: "",
        reporterEmail: "",
        categoryId: categories[0]?.id || "",
        title: "",
        description: "",
        locationText: "",
        photoUrl: "",
      });
      setCoords(null);
    } catch {
      toast.error("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  }

  if (ticketResult) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-[#176B45]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-[#1B2921]">
            Laporan Berhasil Dikirim!
          </h2>
          <p className="text-sm text-[#7B887F] max-w-md mx-auto">
            Simpan nomor tiket di bawah ini untuk memantau status tindak lanjut
            oleh perangkat desa.
          </p>
        </div>

        <div className="mx-auto max-w-xs rounded-2xl border border-[#176B45]/30 bg-[#EAF5EF] px-6 py-4 font-mono text-2xl font-bold text-[#176B45]">
          {ticketResult}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button asChild>
            <Link href={`/pengaduan/lacak?ticket=${ticketResult}`}>
              <Search className="h-4 w-4" />
              Lacak Status Laporan
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setTicketResult(null)}
          >
            Kirim Laporan Baru
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#E6ECE7] bg-white p-6 sm:p-8 space-y-6"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="reporterName">Nama Pelapor *</Label>
          <Input
            id="reporterName"
            required
            placeholder="Nama lengkap Anda"
            value={form.reporterName}
            onChange={(e) => setForm({ ...form, reporterName: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reporterPhone">Nomor WhatsApp / HP *</Label>
          <Input
            id="reporterPhone"
            required
            placeholder="0812xxxxxxxx"
            value={form.reporterPhone}
            onChange={(e) =>
              setForm({ ...form, reporterPhone: e.target.value })
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="categoryId">Kategori Laporan *</Label>
          <select
            id="categoryId"
            required
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            className="flex h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3.5 text-sm text-[#1B2921] focus:border-[#176B45] focus:outline-none focus:ring-2 focus:ring-[#176B45]/15"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reporterEmail">Email (Opsional)</Label>
          <Input
            id="reporterEmail"
            type="email"
            placeholder="nama@email.com"
            value={form.reporterEmail}
            onChange={(e) =>
              setForm({ ...form, reporterEmail: e.target.value })
            }
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="title">Judul Laporan *</Label>
        <Input
          id="title"
          required
          placeholder="Contoh: Jalan berlubang di depan SDN 01"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Deskripsi Kejadian *</Label>
        <Textarea
          id="description"
          required
          rows={4}
          placeholder="Jelaskan kondisi, waktu kejadian, dan detail penting lainnya..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="locationText">Alamat / Lokasi Kejadian *</Label>
        <Input
          id="locationText"
          required
          placeholder="Contoh: Dusun 02 Mekarsari RT 03/RW 02 dekat pertigaan"
          value={form.locationText}
          onChange={(e) => setForm({ ...form, locationText: e.target.value })}
        />
      </div>

      {/* Optional Map Pin */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#176B45]" />
            Tandai Titik di Peta (Opsional — klik peta)
          </Label>
          {coords && (
            <button
              type="button"
              onClick={() => setCoords(null)}
              className="text-xs text-red-600 hover:underline cursor-pointer"
            >
              Hapus Pin ({coords[0].toFixed(4)}, {coords[1].toFixed(4)})
            </button>
          )}
        </div>
        <VillageMapClient
          locations={[]}
          center={defaultCenter}
          height="260px"
          selectable
          selectedCoords={coords}
          onSelectCoords={(lat, lng) => setCoords([lat, lng])}
        />
      </div>

      {/* Photo Upload */}
      <div className="space-y-2">
        <Label>Foto Bukti (Opsional)</Label>
        {form.photoUrl ? (
          <div className="relative inline-block rounded-2xl overflow-hidden border border-[#E6ECE7]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={form.photoUrl}
              alt="Preview bukti"
              className="h-40 w-auto object-cover"
            />
            <button
              type="button"
              onClick={() => setForm({ ...form, photoUrl: "" })}
              className="absolute top-2 right-2 rounded-full bg-black/60 p-1 text-white hover:bg-black cursor-pointer"
              aria-label="Hapus foto"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#E6ECE7] bg-[#F8FAF7] px-6 py-6 text-center transition-colors hover:border-[#176B45]/40">
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin text-[#176B45] mb-2" />
            ) : (
              <Upload className="h-6 w-6 text-[#176B45] mb-2" />
            )}
            <span className="text-sm font-medium text-[#1B2921]">
              {uploading ? "Mengunggah foto..." : "Klik untuk unggah foto bukti"}
            </span>
            <span className="text-xs text-[#7B887F] mt-0.5">
              Gambar hingga 25 MB akan dikompres dan dikonversi ke WebP di server
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
              disabled={uploading}
            />
          </label>
        )}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={loading || uploading}>
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Mengirim Laporan...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Kirim Pengaduan Sekarang
          </>
        )}
      </Button>
    </form>
  );
}
