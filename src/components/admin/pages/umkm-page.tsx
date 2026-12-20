"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Eye, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { SafeImage } from "@/components/ui/safe-image";
import { FormModal } from "@/components/admin/form-modal";

interface UmkmRow {
  id: string;
  name: string;
  ownerName: string;
  description: string;
  products: string | null;
  priceRange: string | null;
  location: string;
  whatsapp: string;
  imageUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
  categoryId: string;
  category: { id: string; name: string };
}

export default function AdminUmkmPage() {
  const [umkms, setUmkms] = useState<UmkmRow[]>([]);
  const { page, pageCount, pageItems, setPage } = usePagination(umkms);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formStep, setFormStep] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    ownerName: "",
    categoryId: "",
    description: "",
    products: "",
    priceRange: "",
    location: "",
    whatsapp: "",
    imageUrl: "",
    isFeatured: false,
    isActive: true,
  });

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/umkm");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat data UMKM");
      setUmkms(data.umkms || []);
      setCategories(data.categories || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memuat data UMKM");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/umkm")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Gagal memuat data UMKM");
        return data;
      })
      .then((data) => {
        if (!active) return;
        setUmkms(data.umkms || []);
        setCategories(data.categories || []);
      })
      .catch((error: unknown) => {
        if (active) toast.error(error instanceof Error ? error.message : "Gagal memuat data UMKM");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  function openCreate() {
    setEditingId(null);
    setFormStep(1);
    setForm({
      name: "",
      ownerName: "",
      categoryId: categories[0]?.id || "",
      description: "",
      products: "",
      priceRange: "",
      location: "",
      whatsapp: "",
      imageUrl: "",
      isFeatured: false,
      isActive: true,
    });
    setShowForm(true);
  }

  function openEdit(row: UmkmRow) {
    setEditingId(row.id);
    setFormStep(1);
    setForm({
      name: row.name,
      ownerName: row.ownerName,
      categoryId: row.categoryId,
      description: row.description,
      products: row.products || "",
      priceRange: row.priceRange || "",
      location: row.location,
      whatsapp: row.whatsapp,
      imageUrl: row.imageUrl || "",
      isFeatured: row.isFeatured,
      isActive: row.isActive,
    });
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (formStep === 1) {
      if (form.name.trim().length < 3 || form.ownerName.trim().length < 3 || !form.categoryId) {
        toast.error("Isi nama usaha, nama pemilik, dan kategori terlebih dahulu.");
        return;
      }
      setFormStep(2);
      return;
    }
    if (formStep === 2) {
      if (form.description.trim().length < 10) {
        toast.error("Deskripsi usaha minimal 10 karakter.");
        return;
      }
      setFormStep(3);
      return;
    }
    if (form.location.trim().length < 3 || form.whatsapp.trim().length < 9) {
      toast.error("Lokasi minimal 3 karakter dan WhatsApp minimal 9 digit.");
      return;
    }
    setSaving(true);
    try {
      const url = editingId
        ? `/api/admin/umkm/${editingId}`
        : "/api/admin/umkm";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal menyimpan UMKM");
        return;
      }
      toast.success("Data UMKM berhasil disimpan");
      setShowForm(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus UMKM ini?")) return;
    const res = await fetch(`/api/admin/umkm/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Gagal menghapus UMKM");
      return;
    }
    toast.success("UMKM dihapus");
    await loadData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">
            Manajemen Data UMKM
          </h1>
          <p className="text-sm text-[#7B887F]">
            Kelola direktori usaha masyarakat desa beserta kontak WhatsApp.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Tambah UMKM
        </Button>
      </div>

      {showForm && (
        <FormModal
          open={showForm}
          title={`${editingId ? "Edit UMKM" : "Tambah UMKM Baru"} · Langkah ${formStep} dari 3`}
          onClose={() => setShowForm(false)}
        >
        <form onSubmit={handleSave} className="space-y-4 p-5">

          {formStep === 1 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Nama Usaha</Label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Nama Pemilik</Label>
              <Input
                required
                value={form.ownerName}
                onChange={(e) =>
                  setForm({ ...form, ownerName: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Kategori</Label>
              <select
                required
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
                className="flex h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            </div>
          )}
          {formStep === 2 && <>
          <div className="space-y-1.5">
            <Label>Deskripsi Usaha</Label>
            <Textarea
              required
              minLength={10}
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Produk Unggulan</Label>
            <Input
              placeholder="Contoh: Kopi Arabika, Robusta, Kopi Tubruk"
              value={form.products}
              onChange={(e) => setForm({ ...form, products: e.target.value })}
            />
          </div>
          </>}
          {formStep === 3 && <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Nomor WhatsApp</Label>
              <Input
                required
                placeholder="62812xxxxxxxx"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Lokasi / Dusun</Label>
              <Input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Kisaran Harga</Label>
              <Input
                placeholder="Rp15.000 - Rp50.000"
                value={form.priceRange}
                onChange={(e) =>
                  setForm({ ...form, priceRange: e.target.value })
                }
              />
            </div>
          </div>
          <ImageUploadField
            label="Foto Produk UMKM"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
          />

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  setForm({ ...form, isFeatured: e.target.checked })
                }
              />
              Tampilkan sebagai UMKM Unggulan
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
              />
              Aktif di Direktori
            </label>
          </div>
          </>}

          <div className="flex justify-between gap-2 border-t border-[#E6ECE7] pt-4">
            {formStep > 1 ? (
              <Button type="button" variant="outline" onClick={() => setFormStep(formStep - 1)}>
                Sebelumnya
              </Button>
            ) : <span />}
            <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {formStep < 3 ? "Berikutnya" : "Simpan UMKM"}
            </Button>
            </div>
          </div>
        </form>
        </FormModal>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-10 text-center text-sm text-[#7B887F]">
          Memuat data UMKM...
        </div>
      ) : umkms.length === 0 ? (
        <EmptyState title="Belum ada UMKM terdaftar" description="Data usaha warga akan muncul setelah ditambahkan." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E6ECE7] bg-white">
          <table className="w-full min-w-[900px] border-collapse text-sm">
            <thead className="bg-[#F8FAF7] text-left text-xs uppercase tracking-wide text-[#68766D]">
              <tr>
                <th className="px-4 py-3 font-semibold">Nama UMKM</th>
                <th className="px-4 py-3 font-semibold">Pemilik</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Lokasi</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6ECE7]">
              {pageItems.map((row) => (
                <tr key={row.id} className="hover:bg-[#FCFDFC]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={row.imageUrl || "/images/umkm-kopi.jpg"}
                        alt={row.name}
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                      />
                      <span className="font-semibold text-[#1B2921]">{row.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#46564C]">{row.ownerName}</td>
                  <td className="px-4 py-3">
                    <Badge variant="secondary">{row.category.name}</Badge>
                  </td>
                  <td className="px-4 py-3 text-[#68766D]">{row.location}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant={row.isActive ? "success" : "destructive"}>
                        {row.isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                      {row.isFeatured && <Badge variant="success">Unggulan</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/superadmin/umkm/${row.id}`}>
                          <Eye className="h-3.5 w-3.5" /> Detail
                        </Link>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(row)}
                        aria-label={`Edit ${row.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => void handleDelete(row.id)}
                        aria-label={`Hapus ${row.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={page}
            pageCount={pageCount}
            totalItems={umkms.length}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
