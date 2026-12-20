"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

interface TermForm {
  slug: string;
  periodLabel: string;
  startYear: number | null;
  endYear: number | null;
  description: string;
  isCurrent: boolean;
  isDemoData: boolean;
  displayOrder: number;
}

const EMPTY_TERM: TermForm = {
  slug: "",
  periodLabel: "",
  startYear: null,
  endYear: null,
  description: "",
  isCurrent: false,
  isDemoData: true,
  displayOrder: 1,
};

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function OfficialTermFormPage({
  termId,
}: {
  termId?: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<TermForm>(EMPTY_TERM);
  const [loading, setLoading] = useState(Boolean(termId));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!termId) return;
    fetch(`/api/admin/officials/terms/${termId}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Gagal memuat periode");
        const term = data.term;
        setForm({
          slug: term.slug,
          periodLabel: term.periodLabel,
          startYear: term.startYear,
          endYear: term.endYear,
          description: term.description,
          isCurrent: term.isCurrent,
          isDemoData: term.isDemoData,
          displayOrder: term.displayOrder,
        });
      })
      .catch((error: unknown) =>
        toast.error(error instanceof Error ? error.message : "Gagal memuat periode")
      )
      .finally(() => setLoading(false));
  }, [termId]);

  async function saveTerm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(
        termId ? `/api/admin/officials/terms/${termId}` : "/api/admin/officials/terms",
        {
          method: termId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan periode");
      toast.success(termId ? "Periode berhasil diperbarui" : "Periode berhasil dibuat");
      router.push(
        termId ? "/superadmin/perangkat" : `/superadmin/perangkat/${data.term.id}`
      );
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan periode");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-[#7B887F]">Memuat data periode...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button asChild variant="outline">
        <Link href="/superadmin/perangkat">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Struktur Perangkat
        </Link>
      </Button>

      <header>
        <h1 className="text-2xl font-bold text-[#1B2921]">
          {termId ? "Edit Periode" : "Tambah Periode"}
        </h1>
        <p className="mt-1 text-sm text-[#7B887F]">
          Simpan informasi periode di halaman ini. Setelah membuat periode, kelola setiap
          profil perangkat dari halaman terpisah.
        </p>
      </header>

      <form
        onSubmit={saveTerm}
        className="space-y-6 rounded-3xl border border-[#DCE9DF] bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="periodLabel">Nama periode</Label>
            <Input
              id="periodLabel"
              required
              minLength={3}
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
            <Label htmlFor="periodSlug">Slug URL</Label>
            <Input
              id="periodSlug"
              required
              value={form.slug}
              onChange={(event) => setForm({ ...form, slug: makeSlug(event.target.value) })}
              placeholder="periode-2024-2030"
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
                setForm({
                  ...form,
                  startYear: event.target.value ? Number(event.target.value) : null,
                })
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
                setForm({
                  ...form,
                  endYear: event.target.value ? Number(event.target.value) : null,
                })
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="termDescription">Ringkasan periode</Label>
          <Textarea
            id="termDescription"
            rows={4}
            required
            minLength={10}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder="Ringkasan masa jabatan dan konteks struktur perangkat."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Label className="flex items-center gap-2 rounded-xl bg-[#F8FAF7] p-4 text-sm">
            <input
              type="checkbox"
              checked={form.isCurrent}
              onChange={(event) => setForm({ ...form, isCurrent: event.target.checked })}
            />
            Periode kepala desa saat ini
          </Label>
          <Label className="flex items-center gap-2 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            <input
              type="checkbox"
              checked={form.isDemoData}
              onChange={(event) => setForm({ ...form, isDemoData: event.target.checked })}
            />
            Data simulasi / demo
          </Label>
        </div>

        <div className="flex justify-end border-t border-[#E6ECE7] pt-4">
          <Button type="submit" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan Periode
          </Button>
        </div>
      </form>
    </div>
  );
}
