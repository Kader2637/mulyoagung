"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

interface ServiceRequestFormProps {
  serviceId: string;
  serviceTitle: string;
}

export function ServiceRequestForm({
  serviceId,
  serviceTitle,
}: ServiceRequestFormProps) {
  const [loading, setLoading] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [form, setForm] = useState({
    applicantName: "",
    nik: "",
    phone: "",
    notes: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/services/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          ...form,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal mengirim pengajuan awal");
        return;
      }
      setSubmittedCode(data.request.requestCode);
      toast.success("Pengajuan awal berhasil dikirim ke perangkat desa!");
      setForm({ applicantName: "", nik: "", phone: "", notes: "" });
    } catch {
      toast.error("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  if (submittedCode) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-3">
        <div className="flex items-center gap-2 text-emerald-800 font-semibold">
          <CheckCircle2 className="h-5 w-5" />
          Pengajuan Awal Tercatat
        </div>
        <p className="text-sm text-emerald-900/80">
          Kode pengajuan awal Anda untuk layanan <strong>{serviceTitle}</strong>:
        </p>
        <div className="rounded-xl bg-white border border-emerald-200 px-4 py-3 font-mono text-lg font-bold text-[#176B45] text-center">
          {submittedCode}
        </div>
        <p className="text-xs text-emerald-900/75 leading-relaxed">
          Simpan kode ini dan bawa dokumen asli ke Kantor Desa untuk proses
          verifikasi serta penerbitan surat resmi oleh perangkat desa.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSubmittedCode(null)}
        >
          Buat Pengajuan Lain
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="applicantName">Nama Lengkap Sesuai KTP</Label>
        <Input
          id="applicantName"
          required
          placeholder="Contoh: Ahmad Fauzi"
          value={form.applicantName}
          onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="nik">NIK (16 Digit)</Label>
        <Input
          id="nik"
          required
          maxLength={16}
          placeholder="3204xxxxxxxxxxxx"
          value={form.nik}
          onChange={(e) =>
            setForm({ ...form, nik: e.target.value.replace(/\D/g, "") })
          }
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="phone">Nomor WhatsApp / HP Aktif</Label>
        <Input
          id="phone"
          required
          placeholder="0812xxxxxxxx"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Keperluan / Keterangan Tambahan</Label>
        <Textarea
          id="notes"
          rows={3}
          placeholder="Jelaskan keperluan surat secara singkat..."
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Mengirim...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Kirim Pengajuan Awal
          </>
        )}
      </Button>
    </form>
  );
}
