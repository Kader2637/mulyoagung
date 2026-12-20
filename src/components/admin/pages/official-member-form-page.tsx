"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

interface OfficialForm {
  name: string;
  position: string;
  description: string;
  imageUrl: string;
  evidenceUrl: string;
  evidenceDescription: string;
  isVillageHead: boolean;
  displayOrder: number;
}

interface TermData {
  periodLabel: string;
  officials: Array<OfficialForm & { id: string }>;
}

const EMPTY_OFFICIAL: OfficialForm = {
  name: "",
  position: "",
  description: "",
  imageUrl: "",
  evidenceUrl: "",
  evidenceDescription: "",
  isVillageHead: false,
  displayOrder: 0,
};

export function OfficialMemberFormPage({
  termId,
  officialId,
}: {
  termId: string;
  officialId?: string;
}) {
  const router = useRouter();
  const [term, setTerm] = useState<TermData | null>(null);
  const [form, setForm] = useState<OfficialForm>(EMPTY_OFFICIAL);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/officials/terms/${termId}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Gagal memuat periode");
        const loadedTerm: TermData = data.term;
        setTerm(loadedTerm);
        const official = loadedTerm.officials.find((item) => item.id === officialId);
        if (officialId && !official) throw new Error("Profil perangkat tidak ditemukan");
        if (official) {
          setForm({
            name: official.name,
            position: official.position,
            description: official.description,
            imageUrl: official.imageUrl || "",
            evidenceUrl: official.evidenceUrl || "",
            evidenceDescription: official.evidenceDescription || "",
            isVillageHead: official.isVillageHead,
            displayOrder: official.displayOrder,
          });
        } else {
          setForm({
            ...EMPTY_OFFICIAL,
            isVillageHead: loadedTerm.officials.length === 0,
            displayOrder: loadedTerm.officials.length,
          });
        }
      })
      .catch((error: unknown) =>
        toast.error(error instanceof Error ? error.message : "Gagal memuat periode")
      )
      .finally(() => setLoading(false));
  }, [termId, officialId]);

  async function saveOfficial(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(
        officialId
          ? `/api/admin/officials/terms/${termId}/officials/${officialId}`
          : `/api/admin/officials/terms/${termId}/officials`,
        {
          method: officialId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan profil perangkat");
      toast.success(officialId ? "Profil perangkat diperbarui" : "Profil perangkat ditambahkan");
      router.push(`/superadmin/perangkat/${termId}`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan profil perangkat");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-[#7B887F]">Memuat formulir perangkat...</p>;
  }

  if (!term) {
    return <p className="text-sm text-red-600">Periode tidak ditemukan.</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button asChild variant="outline">
        <Link href={`/superadmin/perangkat/${termId}`}>
          <ArrowLeft className="h-4 w-4" /> Kembali ke Perangkat
        </Link>
      </Button>

      <header>
        <h1 className="text-2xl font-bold text-[#1B2921]">
          {officialId ? "Edit Profil Perangkat" : "Tambah Profil Perangkat"}
        </h1>
        <p className="mt-1 text-sm text-[#7B887F]">
          Periode {term.periodLabel}. Isi foto dan dokumen bukti jika tersedia.
        </p>
      </header>

      <form
        onSubmit={saveOfficial}
        className="space-y-5 rounded-3xl border border-[#DCE9DF] bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="officialName">Nama</Label>
            <Input
              id="officialName"
              required
              minLength={2}
              maxLength={120}
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Nama sesuai dokumen resmi"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="officialPosition">Jabatan</Label>
            <Input
              id="officialPosition"
              required
              minLength={2}
              maxLength={120}
              value={form.position}
              onChange={(event) => setForm({ ...form, position: event.target.value })}
              placeholder="Kepala Desa / Sekretaris Desa / ..."
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="officialDescription">Deskripsi profil / tugas</Label>
          <Textarea
            id="officialDescription"
            required
            minLength={5}
            maxLength={3000}
            rows={4}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder="Deskripsi singkat tugas atau keterangan pejabat."
          />
        </div>

        <ImageUploadField
          label="Foto pejabat (opsional)"
          value={form.imageUrl}
          onChange={(imageUrl) => setForm({ ...form, imageUrl })}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <ImageUploadField
              label="Bukti / dokumen sumber (opsional)"
              value={form.evidenceUrl}
              onChange={(evidenceUrl) => setForm({ ...form, evidenceUrl })}
            />
            <p className="text-xs text-[#7B887F]">
              Unggah bukti gambar atau masukkan tautan arsip resmi yang boleh dipublikasikan.
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="evidenceDescription">Keterangan bukti</Label>
            <Textarea
              id="evidenceDescription"
              maxLength={2000}
              rows={4}
              value={form.evidenceDescription}
              onChange={(event) => setForm({ ...form, evidenceDescription: event.target.value })}
              placeholder="Nama dokumen, nomor/tanggal SK, dan sumber arsip."
            />
          </div>
        </div>

        <Label className="flex items-center gap-2 rounded-xl bg-[#F8FAF7] p-4 text-sm">
          <input
            type="checkbox"
            checked={form.isVillageHead}
            onChange={(event) => setForm({ ...form, isVillageHead: event.target.checked })}
          />
          Tandai sebagai Kepala Desa periode ini
        </Label>

        <div className="flex justify-end border-t border-[#E6ECE7] pt-4">
          <Button type="submit" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan Profil
          </Button>
        </div>
      </form>
    </div>
  );
}
