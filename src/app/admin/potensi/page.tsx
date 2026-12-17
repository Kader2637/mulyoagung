"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface PotentialRow {
  id: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  location: string | null;
  isPublished: boolean;
}

const EMPTY_FORM = {
  title: "",
  category: "Pertanian",
  summary: "",
  description: "",
  location: "",
  isPublished: true,
};

export default function AdminPotensiPage() {
  const [items, setItems] = useState<PotentialRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/potentials");
      const data = await res.json();
      setItems(data.potentials || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/admin/potentials")
      .then((r) => r.json())
      .then((d) => setItems(d.potentials || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId
        ? `/api/admin/potentials/${editingId}`
        : "/api/admin/potentials";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json();
        toast.error(d.error || "Gagal menyimpan potensi desa");
        return;
      }
      toast.success("Potensi desa berhasil disimpan");
      setShowForm(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus potensi desa ini?")) return;
    const res = await fetch(`/api/admin/potentials/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Potensi desa dihapus");
      await loadData();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">
            Data Potensi Desa
          </h1>
          <p className="text-sm text-[#7B887F]">
            Kelola potensi pertanian, wisata, produk lokal, budaya, dan
            kerajinan desa.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_FORM);
            setShowForm(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Tambah Potensi
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#E6ECE7] pb-3">
            <h2 className="font-bold text-[#1B2921]">
              {editingId ? "Edit Potensi Desa" : "Tambah Potensi Desa"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-[#7B887F] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Judul Potensi</Label>
              <Input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Kategori</Label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="flex h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3.5 text-sm"
              >
                <option value="Pertanian">Pertanian</option>
                <option value="Wisata">Wisata</option>
                <option value="Produk Lokal">Produk Lokal</option>
                <option value="Budaya">Budaya</option>
                <option value="Kerajinan">Kerajinan</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Lokasi</Label>
              <Input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Ringkasan</Label>
            <Textarea
              required
              rows={2}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Deskripsi Lengkap</Label>
            <Textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Simpan
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-10 text-center text-sm text-[#7B887F]">
          Memuat potensi desa...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((row) => (
            <div
              key={row.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E6ECE7] bg-white p-5 space-y-3"
            >
              <div className="space-y-1.5">
                <Badge>{row.category}</Badge>
                <h3 className="font-bold text-[#1B2921]">{row.title}</h3>
                <p className="text-xs text-[#7B887F] line-clamp-2">
                  {row.summary}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6ECE7]">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingId(row.id);
                    setForm({
                      title: row.title,
                      category: row.category,
                      summary: row.summary,
                      description: row.description,
                      location: row.location || "",
                      isPublished: row.isPublished,
                    });
                    setShowForm(true);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(row.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
