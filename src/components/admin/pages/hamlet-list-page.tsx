"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Loader2, MapPin, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { FormModal } from "@/components/admin/form-modal";

interface HamletRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  isPublished: boolean;
  population: number;
  householdCount: number;
  _count: { statistics: number; gallery: number; news: number; potentials: number; agendas: number };
}

const EMPTY_FORM = { name: "", description: "", isPublished: false };

export default function AdminHamletsPage({
  basePath,
}: {
  basePath: "/superadmin";
}) {
  const [hamlets, setHamlets] = useState<HamletRow[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadHamlets() {
    const response = await fetch("/api/admin/dusun");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Gagal memuat data dusun");
    setHamlets(data.hamlets);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/dusun")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Gagal memuat data dusun");
        if (!cancelled) setHamlets(data.hamlets);
      })
      .catch((error: unknown) => {
        if (!cancelled) toast.error(error instanceof Error ? error.message : "Gagal memuat data dusun");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/admin/dusun", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Gagal menyimpan dusun");
        return;
      }
      toast.success("Dusun berhasil ditambahkan");
      setForm(EMPTY_FORM);
      setShowForm(false);
      await loadHamlets();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan dusun");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(hamlet: HamletRow) {
    if (!confirm(`Hapus ${hamlet.name}? Konten terkait akan tetap disimpan tanpa relasi dusun.`)) return;
    try {
      const response = await fetch(`/api/admin/dusun/${hamlet.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menghapus dusun");
      toast.success("Dusun berhasil dihapus");
      await loadHamlets();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus dusun");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">Manajemen Dusun</h1>
          <p className="text-sm text-[#7B887F]">Kelola profil, publikasi, dan konten setiap dusun.</p>
        </div>
        <Button onClick={() => setShowForm((open) => !open)}>
          <Plus className="h-4 w-4" />
          Tambah Dusun
        </Button>
      </div>

      <FormModal open={showForm} title="Tambah Dusun" onClose={() => setShowForm(false)}>
        <form onSubmit={handleCreate} className="space-y-4 p-5">
          <div className="space-y-1.5">
            <Label htmlFor="hamlet-name">Nama dusun</Label>
            <Input id="hamlet-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hamlet-description">Deskripsi</Label>
            <Textarea id="hamlet-description" required minLength={10} rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#58665D]">
            <input type="checkbox" checked={form.isPublished} onChange={(event) => setForm({ ...form, isPublished: event.target.checked })} />
            Tampilkan pada website publik
          </label>
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan Dusun"}</Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
          </div>
        </form>
      </FormModal>

      {loading ? (
        <div className="flex justify-center rounded-2xl border border-[#E6ECE7] bg-white p-10"><Loader2 className="h-5 w-5 animate-spin text-[#176B45]" /></div>
      ) : hamlets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C9D8CE] bg-white p-10 text-center text-sm text-[#7B887F]">Belum ada data dusun.</div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {hamlets.map((hamlet) => (
            <article key={hamlet.id} className="rounded-2xl border border-[#E6ECE7] bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#176B45]" />
                    <h2 className="font-bold text-[#1B2921]">{hamlet.name}</h2>
                    <Badge className={hamlet.isPublished ? "" : "bg-slate-100 text-slate-600"}>
                      {hamlet.isPublished ? "Publik" : "Draft"}
                    </Badge>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-[#7B887F]">{hamlet.description}</p>
                </div>
                <button type="button" onClick={() => handleDelete(hamlet)} aria-label={`Hapus ${hamlet.name}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-[#58665D] sm:grid-cols-4">
                <span>Penduduk: {hamlet.population.toLocaleString("id-ID")}</span>
                <span>KK: {hamlet.householdCount.toLocaleString("id-ID")}</span>
                <span>Galeri: {hamlet._count.gallery}</span>
                <span>Konten: {hamlet._count.news + hamlet._count.potentials + hamlet._count.agendas}</span>
              </div>
              <Link href={`${basePath}/dusun/${hamlet.id}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#176B45] hover:underline">
                Detail & Kelola Dusun <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
