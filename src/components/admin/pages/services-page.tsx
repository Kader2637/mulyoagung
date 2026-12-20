"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { FormModal } from "@/components/admin/form-modal";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { formatDate } from "@/lib/utils";

interface ServiceRow {
  id: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  procedure: string;
  estimatedTime: string;
  fee: string;
  officeHours: string;
  isActive: boolean;
  requirements: { id: string; title: string; description: string | null; isRequired: boolean }[];
}

interface RequestRow {
  id: string;
  requestCode: string;
  applicantName: string;
  nik: string;
  phone: string;
  notes: string | null;
  status: string;
  officerNote: string | null;
  createdAt: string;
  service: { title: string };
}

const EMPTY_FORM = {
  title: "",
  category: "Administrasi",
  summary: "",
  description: "",
  procedure: "",
  estimatedTime: "",
  fee: "Gratis",
  officeHours: "Senin - Jumat, 08.00 - 15.00 WIB",
  isActive: true,
  requirements: "",
};

export default function AdminLayananPage() {
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const requestPagination = usePagination(requests);
  const servicePagination = usePagination(services);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formStep, setFormStep] = useState(1);
  const [form, setForm] = useState(EMPTY_FORM);
  const [requestStatuses, setRequestStatuses] = useState<Record<string, string>>({});
  const [requestNotes, setRequestNotes] = useState<Record<string, string>>({});

  async function loadData() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/services");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal memuat data layanan");
      setServices(data.services || []);
      setRequests(data.requests || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memuat data layanan");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/services")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Gagal memuat data layanan");
        if (active) {
          setServices(data.services || []);
          setRequests(data.requests || []);
        }
      })
      .catch((error: unknown) => {
        if (active) toast.error(error instanceof Error ? error.message : "Gagal memuat data layanan");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  function openCreateForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormStep(1);
    setFormOpen(true);
  }

  function openEditForm(service: ServiceRow) {
    setEditingId(service.id);
    setForm({
      title: service.title,
      category: service.category,
      summary: service.summary,
      description: service.description,
      procedure: service.procedure,
      estimatedTime: service.estimatedTime,
      fee: service.fee,
      officeHours: service.officeHours,
      isActive: service.isActive,
      requirements: service.requirements.map((requirement) => requirement.title).join("\n"),
    });
    setFormStep(1);
    setFormOpen(true);
  }

  async function saveService(event: React.FormEvent) {
    event.preventDefault();
    if (formStep === 1) {
      if (form.title.trim().length < 3 || form.category.trim().length < 2 ||
          form.summary.trim().length < 10 || form.estimatedTime.trim().length < 2) {
        toast.error("Lengkapi nama, kategori, ringkasan (min. 10 karakter), dan estimasi waktu.");
        return;
      }
      setFormStep(2);
      return;
    }

    setSaving(true);
    try {
      const requirements = form.requirements
        .split("\n")
        .map((title) => title.trim())
        .filter(Boolean)
        .map((title) => ({ title, isRequired: true }));
      const response = await fetch(
        editingId ? `/api/admin/services/${editingId}` : "/api/admin/services",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, requirements }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan layanan");
      toast.success(editingId ? "Layanan berhasil diperbarui" : "Layanan berhasil ditambahkan");
      setFormOpen(false);
      await loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan layanan");
    } finally {
      setSaving(false);
    }
  }

  async function deleteService(service: ServiceRow) {
    if (!confirm(`Nonaktifkan layanan "${service.title}"? Data pengajuan lama tetap disimpan.`)) return;
    try {
      const response = await fetch(`/api/admin/services/${service.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menonaktifkan layanan");
      toast.success("Layanan dinonaktifkan");
      await loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menonaktifkan layanan");
    }
  }

  async function updateRequestStatus(request: RequestRow) {
    const status = requestStatuses[request.id] || request.status;
    const officerNote = requestNotes[request.id] || "";
    if (status === "DITOLAK" && officerNote.trim().length < 5) {
      toast.error("Alasan penolakan minimal 5 karakter");
      return;
    }

    try {
      const response = await fetch(`/api/admin/services/requests/${request.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, officerNote }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal memperbarui status");
      setRequestStatuses((current) => {
        const next = { ...current };
        delete next[request.id];
        return next;
      });
      setRequestNotes((current) => {
        const next = { ...current };
        delete next[request.id];
        return next;
      });
      toast.success("Status pengajuan pelayanan diperbarui");
      await loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memperbarui status");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#1B2921]">Layanan Administrasi</h1>
        <p className="text-sm text-[#7B887F]">
          Kelola katalog layanan dan tindak lanjuti pengajuan warga.
        </p>
      </div>

      <FormModal
        open={formOpen}
        title={`${editingId ? "Edit" : "Tambah"} Layanan · Langkah ${formStep} dari 2`}
        onClose={() => setFormOpen(false)}
      >
        <form onSubmit={saveService} className="space-y-5 p-5">
          {formStep === 1 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Nama layanan</Label>
                <Input required minLength={3} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Kategori</Label>
                <Input required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Estimasi waktu</Label>
                <Input required value={form.estimatedTime} onChange={(event) => setForm({ ...form, estimatedTime: event.target.value })} placeholder="1-3 hari kerja" />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Ringkasan (minimal 10 karakter)</Label>
                <Textarea required minLength={10} rows={3} value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Biaya</Label>
                  <Input required value={form.fee} onChange={(event) => setForm({ ...form, fee: event.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Jam pelayanan</Label>
                  <Input value={form.officeHours} onChange={(event) => setForm({ ...form, officeHours: event.target.value })} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Deskripsi (minimal 10 karakter)</Label>
                <Textarea required minLength={10} rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Prosedur pelayanan (minimal 10 karakter)</Label>
                <Textarea required minLength={10} rows={3} value={form.procedure} onChange={(event) => setForm({ ...form, procedure: event.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Syarat dokumen (satu per baris, opsional)</Label>
                <Textarea rows={3} value={form.requirements} onChange={(event) => setForm({ ...form, requirements: event.target.value })} placeholder={"Fotokopi KTP\nFotokopi Kartu Keluarga"} />
              </div>
              <label className="flex items-center gap-2 text-sm text-[#34463A]">
                <input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} />
                Tampilkan layanan untuk warga
              </label>
            </div>
          )}
          <div className="flex justify-between gap-2 border-t border-[#E6ECE7] pt-4">
            {formStep === 2 ? (
              <Button type="button" variant="outline" onClick={() => setFormStep(1)}>Sebelumnya</Button>
            ) : <span />}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Batal</Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {formStep === 1 ? "Berikutnya" : editingId ? "Simpan perubahan" : "Buat layanan"}
              </Button>
            </div>
          </div>
        </form>
      </FormModal>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#1B2921]">
          Antrean Pengajuan Warga ({requests.length})
        </h2>
        {loading ? (
          <div className="rounded-2xl border border-[#E6ECE7] bg-white p-8 text-center text-sm text-[#7B887F]">Memuat data layanan...</div>
        ) : requests.length === 0 ? (
          <EmptyState title="Belum ada pengajuan" description="Pengajuan layanan warga akan muncul di sini." />
        ) : (
          <div className="space-y-3">
            {requestPagination.pageItems.map((request) => {
              const status = requestStatuses[request.id] || request.status;
              return (
                <article key={request.id} className="space-y-3 rounded-2xl border border-[#E6ECE7] bg-white p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#176B45]">{request.requestCode}</span>
                        <Badge variant="secondary">{request.service.title}</Badge>
                        <span className="text-xs text-[#7B887F]">{formatDate(request.createdAt, true)}</span>
                      </div>
                      <p className="font-semibold text-[#1B2921]">{request.applicantName} · NIK {request.nik}</p>
                      <p className="text-xs text-[#7B887F]">HP: {request.phone}{request.notes ? ` · ${request.notes}` : ""}</p>
                      {request.officerNote && <p className="text-xs text-red-700">Catatan petugas: {request.officerNote}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={status}
                        onChange={(event) => setRequestStatuses({ ...requestStatuses, [request.id]: event.target.value })}
                        className="h-10 rounded-xl border border-[#E6ECE7] bg-[#F8FAF7] px-3 text-xs font-semibold text-[#1B2921]"
                      >
                        <option value="MENUNGGU_VERIFIKASI">Menunggu verifikasi</option>
                        <option value="DIVERIFIKASI">Diverifikasi</option>
                        <option value="SIAP_DIAMBIL">Siap diambil</option>
                        <option value="SELESAI">Selesai</option>
                        <option value="DITOLAK">Ditolak</option>
                      </select>
                      <Button type="button" size="sm" onClick={() => void updateRequestStatus(request)}>Simpan status</Button>
                    </div>
                  </div>
                  {status === "DITOLAK" && (
                    <Textarea
                      required
                      minLength={5}
                      rows={2}
                      value={requestNotes[request.id] || ""}
                      onChange={(event) => setRequestNotes({ ...requestNotes, [request.id]: event.target.value })}
                      placeholder="Alasan penolakan wajib diisi (min. 5 karakter)"
                    />
                  )}
                </article>
              );
            })}
            <Pagination
              page={requestPagination.page}
              pageCount={requestPagination.pageCount}
              totalItems={requests.length}
              onPageChange={requestPagination.setPage}
            />
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#1B2921]">Katalog Layanan</h2>
            <p className="text-sm text-[#7B887F]">Atur informasi yang dapat dibaca warga.</p>
          </div>
          <Button onClick={openCreateForm}><Plus className="h-4 w-4" /> Tambah layanan</Button>
        </div>
        {services.length === 0 ? (
          <EmptyState title="Belum ada layanan terdaftar" description="Tambahkan layanan untuk mulai menerima pengajuan." />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {servicePagination.pageItems.map((service) => (
              <article key={service.id} className="space-y-3 rounded-2xl border border-[#E6ECE7] bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="mb-1 flex flex-wrap gap-2">
                      <Badge variant="secondary">{service.category}</Badge>
                      <Badge variant={service.isActive ? "success" : "secondary"}>{service.isActive ? "Aktif" : "Nonaktif"}</Badge>
                    </div>
                    <h3 className="font-bold text-[#1B2921]">{service.title}</h3>
                  </div>
                  <Badge>{service.fee}</Badge>
                </div>
                <p className="text-sm text-[#58665D]">{service.summary}</p>
                <p className="text-xs text-[#7B887F]">Estimasi {service.estimatedTime} · {service.requirements.length} syarat</p>
                <div className="flex justify-end gap-2 border-t border-[#E6ECE7] pt-3">
                  <Button type="button" size="sm" variant="outline" onClick={() => openEditForm(service)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
                  {service.isActive && (
                    <Button type="button" size="sm" variant="destructive" onClick={() => void deleteService(service)}><Trash2 className="h-3.5 w-3.5" /> Nonaktifkan</Button>
                  )}
                </div>
              </article>
            ))}
            <div className="col-span-full">
              <Pagination
                page={servicePagination.page}
                pageCount={servicePagination.pageCount}
                totalItems={services.length}
                onPageChange={servicePagination.setPage}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
