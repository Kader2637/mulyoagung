"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Badge } from "@/components/ui/badge";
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

interface TermForm {
  slug: string;
  periodLabel: string;
  startYear: number | null;
  endYear: number | null;
  description: string;
  isCurrent: boolean;
  isDemoData: boolean;
  displayOrder: number;
  officials: OfficialForm[];
}

interface OfficerTerm extends TermForm {
  id: string;
}

const emptyOfficial = (displayOrder = 1): OfficialForm => ({
  name: "",
  position: "",
  description: "",
  imageUrl: "",
  evidenceUrl: "",
  evidenceDescription: "",
  isVillageHead: displayOrder === 1,
  displayOrder,
});

const emptyTerm = (): TermForm => ({
  slug: "",
  periodLabel: "",
  startYear: null,
  endYear: null,
  description: "",
  isCurrent: false,
  isDemoData: true,
  displayOrder: 1,
  officials: [emptyOfficial()],
});

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminVillageOfficialsPage() {
  const [terms, setTerms] = useState<OfficerTerm[]>([]);
  const [form, setForm] = useState<TermForm>(emptyTerm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadTerms() {
    const response = await fetch("/api/admin/officials/terms");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Gagal memuat struktur perangkat");
    setTerms(data.terms);
  }

  useEffect(() => {
    Promise.resolve()
      .then(loadTerms)
      .catch((error: unknown) =>
        toast.error(error instanceof Error ? error.message : "Gagal memuat struktur perangkat")
      )
      .finally(() => setLoading(false));
  }, []);

  function startCreate() {
    setEditingId(null);
    setForm(emptyTerm());
    setFormOpen(true);
  }

  function startEdit(term: OfficerTerm) {
    setEditingId(term.id);
    setForm({
      slug: term.slug,
      periodLabel: term.periodLabel,
      startYear: term.startYear,
      endYear: term.endYear,
      description: term.description,
      isCurrent: term.isCurrent,
      isDemoData: term.isDemoData,
      displayOrder: term.displayOrder,
      officials: term.officials.map((official) => ({
        ...official,
        imageUrl: official.imageUrl || "",
        evidenceUrl: official.evidenceUrl || "",
        evidenceDescription: official.evidenceDescription || "",
      })),
    });
    setFormOpen(true);
  }

  function updateOfficial(index: number, patch: Partial<OfficialForm>) {
    setForm((current) => ({
      ...current,
      officials: current.officials.map((official, itemIndex) => {
        const next = itemIndex === index ? { ...official, ...patch } : official;
        if (patch.isVillageHead && itemIndex !== index) {
          return { ...official, isVillageHead: false };
        }
        return next;
      }),
    }));
  }

  async function saveTerm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.officials.filter((official) => official.isVillageHead).length !== 1) {
      toast.error("Pilih tepat satu kepala desa untuk periode ini");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        officials: form.officials.map((official, index) => ({
          ...official,
          displayOrder: index + 1,
        })),
      };
      const response = await fetch(
        editingId ? `/api/admin/officials/terms/${editingId}` : "/api/admin/officials/terms",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan periode perangkat");
      toast.success("Struktur periode berhasil disimpan");
      setFormOpen(false);
      setEditingId(null);
      setForm(emptyTerm());
      await loadTerms();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan periode perangkat");
    } finally {
      setSaving(false);
    }
  }

  async function deleteTerm(term: OfficerTerm) {
    if (!window.confirm(`Hapus periode ${term.periodLabel} beserta semua profil perangkatnya?`)) {
      return;
    }
    const response = await fetch(`/api/admin/officials/terms/${term.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) {
      toast.error(data.error || "Gagal menghapus periode");
      return;
    }
    toast.success("Periode dan profil perangkatnya dihapus");
    await loadTerms();
  }

  if (loading) {
    return <p className="text-sm text-[#7B887F]">Memuat struktur perangkat...</p>;
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">Struktur Perangkat Desa</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#7B887F]">
            Kelola kepala desa dan seluruh perangkat untuk setiap periode. Isi deskripsi,
            foto, serta dokumen bukti agar profil publik lengkap.
          </p>
        </div>
        <Button onClick={startCreate}>
          <Plus className="h-4 w-4" /> Tambah Periode
        </Button>
      </header>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
        Data yang bertanda <strong>Demo</strong> adalah simulasi, bukan daftar pejabat
        sebenarnya. Hapus tanda demo hanya setelah nama, periode, dan bukti diverifikasi
        dari dokumen resmi.
      </div>

      {formOpen && (
        <form onSubmit={saveTerm} className="space-y-6 rounded-3xl border border-[#DCE9DF] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b border-[#E6ECE7] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#1B2921]">
                {editingId ? "Edit Periode dan Perangkat" : "Periode Baru"}
              </h2>
              <p className="mt-1 text-xs text-[#7B887F]">
                Setiap periode wajib memiliki tepat satu Kepala Desa.
              </p>
            </div>
            <button type="button" onClick={() => setFormOpen(false)} aria-label="Tutup form">
              <X className="h-5 w-5 text-[#7B887F]" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="periodLabel">Nama periode</Label>
              <Input
                id="periodLabel"
                required
                value={form.periodLabel}
                onChange={(event) =>
                  setForm({
                    ...form,
                    periodLabel: event.target.value,
                    slug: makeSlug(event.target.value),
                  })
                }
                placeholder="Periode 2024–2030"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="periodSlug">Slug</Label>
              <Input
                id="periodSlug"
                required
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: makeSlug(event.target.value) })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="startYear">Tahun mulai</Label>
              <Input
                id="startYear"
                type="number"
                min={1900}
                max={2200}
                value={form.startYear ?? ""}
                onChange={(event) =>
                  setForm({ ...form, startYear: event.target.value ? Number(event.target.value) : null })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="endYear">Tahun selesai</Label>
              <Input
                id="endYear"
                type="number"
                min={1900}
                max={2200}
                value={form.endYear ?? ""}
                onChange={(event) =>
                  setForm({ ...form, endYear: event.target.value ? Number(event.target.value) : null })
                }
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="termDescription">Ringkasan periode</Label>
            <Textarea
              id="termDescription"
              rows={3}
              required
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Ringkasan masa jabatan dan konteks struktur perangkat."
            />
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-2xl bg-[#F8FAF7] p-4">
            <label className="flex items-center gap-2 text-sm font-medium text-[#1B2921]">
              <input
                type="checkbox"
                checked={form.isCurrent}
                onChange={(event) => setForm({ ...form, isCurrent: event.target.checked })}
              />
              Periode kepala desa saat ini
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-amber-800">
              <input
                type="checkbox"
                checked={form.isDemoData}
                onChange={(event) => setForm({ ...form, isDemoData: event.target.checked })}
              />
              Data simulasi / demo
            </label>
          </div>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6ECE7] pb-3">
              <div>
                <h3 className="font-bold text-[#1B2921]">Nama dan Profil Perangkat</h3>
                <p className="text-xs text-[#7B887F]">Tambahkan jabatan, ringkasan tugas, foto, dan sumber bukti.</p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => setForm((current) => ({
                  ...current,
                  officials: [...current.officials, emptyOfficial(current.officials.length + 1)],
                }))}
              >
                <Plus className="h-4 w-4" /> Tambah Jabatan
              </Button>
            </div>

            {form.officials.map((official, index) => (
              <article key={index} className="space-y-4 rounded-2xl border border-[#E6ECE7] bg-[#FCFDFC] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-[#EAF5EF] text-xs font-bold text-[#176B45]">
                      {index + 1}
                    </span>
                    <h4 className="font-semibold text-[#1B2921]">Profil Jabatan</h4>
                    {official.isVillageHead && <Badge>Kepala Desa</Badge>}
                  </div>
                  {form.officials.length > 1 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => setForm((current) => ({
                        ...current,
                        officials: current.officials.filter((_, itemIndex) => itemIndex !== index),
                      }))}
                      aria-label="Hapus jabatan"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Nama</Label>
                    <Input
                      required
                      value={official.name}
                      onChange={(event) => updateOfficial(index, { name: event.target.value })}
                      placeholder="Nama sesuai dokumen resmi"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Jabatan</Label>
                    <Input
                      required
                      value={official.position}
                      onChange={(event) => updateOfficial(index, { position: event.target.value })}
                      placeholder="Kepala Desa / Sekretaris Desa / ..."
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Deskripsi profil / tugas</Label>
                  <Textarea
                    rows={2}
                    required
                    value={official.description}
                    onChange={(event) => updateOfficial(index, { description: event.target.value })}
                    placeholder="Deskripsi singkat tugas atau keterangan pejabat."
                  />
                </div>
                <ImageUploadField
                  label="Foto pejabat (opsional)"
                  value={official.imageUrl}
                  onChange={(imageUrl) => updateOfficial(index, { imageUrl })}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <ImageUploadField
                      label="Bukti / dokumen sumber (opsional)"
                      value={official.evidenceUrl}
                      onChange={(evidenceUrl) => updateOfficial(index, { evidenceUrl })}
                    />
                    <p className="text-xs text-[#7B887F]">Tautkan hasil pindai SK atau arsip resmi yang diizinkan untuk dipublikasikan.</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Keterangan bukti</Label>
                    <Textarea
                      rows={3}
                      value={official.evidenceDescription}
                      onChange={(event) => updateOfficial(index, { evidenceDescription: event.target.value })}
                      placeholder="Nama dokumen, nomor/tanggal SK, dan sumber arsip."
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#176B45]">
                  <input
                    type="checkbox"
                    checked={official.isVillageHead}
                    onChange={(event) => updateOfficial(index, { isVillageHead: event.target.checked })}
                  />
                  Tandai sebagai Kepala Desa periode ini
                </label>
              </article>
            ))}
          </section>

          <div className="flex justify-end gap-2 border-t border-[#E6ECE7] pt-4">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Batal</Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Simpan Periode
            </Button>
          </div>
        </form>
      )}

      {terms.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#C7D6CB] bg-white p-10 text-center">
          <h2 className="font-bold text-[#1B2921]">Belum ada struktur periode</h2>
          <p className="mt-1 text-sm text-[#7B887F]">Tambahkan periode dan susunan perangkat untuk ditampilkan di website.</p>
        </div>
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {terms.map((term) => {
            const head = term.officials.find((official) => official.isVillageHead);
            return (
              <article key={term.id} className="space-y-4 rounded-3xl border border-[#E6ECE7] bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="mb-2 flex flex-wrap gap-2">
                      {term.isCurrent && <Badge>Saat ini</Badge>}
                      {term.isDemoData && <Badge variant="warning">Demo · simulasi</Badge>}
                    </div>
                    <h2 className="text-lg font-bold text-[#1B2921]">{term.periodLabel}</h2>
                    <p className="mt-1 text-xs text-[#7B887F]">
                      {term.startYear || "—"} – {term.endYear || "Berjalan"} · {term.officials.length} jabatan
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button type="button" size="sm" variant="outline" onClick={() => startEdit(term)} aria-label="Edit periode">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" size="sm" variant="destructive" onClick={() => void deleteTerm(term)} aria-label="Hapus periode">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="line-clamp-3 text-sm leading-relaxed text-[#58665D]">{term.description}</p>
                <div className="rounded-2xl bg-[#F8FAF7] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#176B45]">Kepala Desa</p>
                  <p className="mt-1 font-bold text-[#1B2921]">{head?.name || "Belum diisi"}</p>
                  <p className="text-xs text-[#7B887F]">{head?.position || "Jabatan belum ditentukan"}</p>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
