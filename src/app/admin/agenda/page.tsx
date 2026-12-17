"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Calendar, Loader2, MapPin, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

interface AgendaRow {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string;
  eventDate: string;
  startTime: string;
  endTime: string | null;
}

export default function AdminAgendaPage() {
  const [agendas, setAgendas] = useState<AgendaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "Musyawarah",
    description: "",
    location: "",
    eventDate: "",
    startTime: "08.00 WIB",
    endTime: "",
  });

  async function loadData() {
    const res = await fetch("/api/admin/agendas");
    const data = await res.json();
    setAgendas(data.agendas || []);
  }

  useEffect(() => {
    fetch("/api/admin/agendas")
      .then((r) => r.json())
      .then((d) => setAgendas(d.agendas || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/agendas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json();
        toast.error(d.error || "Gagal menyimpan agenda");
        return;
      }
      toast.success("Agenda desa ditambahkan");
      setShowForm(false);
      setForm({
        title: "",
        category: "Musyawarah",
        description: "",
        location: "",
        eventDate: "",
        startTime: "08.00 WIB",
        endTime: "",
      });
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus agenda ini?")) return;
    const res = await fetch(`/api/admin/agendas/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Agenda dihapus");
      await loadData();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">Agenda Kegiatan Desa</h1>
          <p className="text-sm text-[#7B887F]">
            Kelola jadwal musyawarah, gotong royong, kebudayaan, dan kegiatan warga.
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Tambah Agenda
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#E6ECE7] pb-3">
            <h2 className="font-bold text-[#1B2921]">Agenda Baru</h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-[#7B887F] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Nama Kegiatan</Label>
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
                <option value="Musyawarah">Musyawarah</option>
                <option value="Gotong Royong">Gotong Royong</option>
                <option value="Kebudayaan">Kebudayaan</option>
                <option value="Olahraga">Olahraga</option>
                <option value="Masyarakat">Program Masyarakat</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2 space-y-1.5">
              <Label>Lokasi</Label>
              <Input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Tanggal</Label>
              <Input
                type="date"
                required
                value={form.eventDate}
                onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Waktu Mulai</Label>
              <Input
                required
                placeholder="08.00 WIB"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Deskripsi</Label>
            <Textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Simpan Agenda
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-[#7B887F]">Memuat agenda...</p>
      ) : (
        <div className="space-y-3">
          {agendas.map((a) => (
            <div
              key={a.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#E6ECE7] bg-white p-5"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge>{a.category}</Badge>
                  <span className="text-xs text-[#7B887F] inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(a.eventDate)} • {a.startTime}
                  </span>
                </div>
                <h3 className="font-bold text-[#1B2921]">{a.title}</h3>
                <p className="text-xs text-[#7B887F] inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#176B45]" />
                  {a.location}
                </p>
              </div>
              <Button size="sm" variant="destructive" onClick={() => handleDelete(a.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
