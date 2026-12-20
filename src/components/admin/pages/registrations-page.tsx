"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Check,
  Clock3,
  Eye,
  Loader2,
  MapPin,
  RotateCw,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { FormModal } from "@/components/admin/form-modal";

interface Registration {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  nik: string | null;
  address: string | null;
  rt: string | null;
  rw: string | null;
  createdAt: string;
  role: { code: string; name: string };
  umkmProfile: {
    name: string;
    description: string;
    location: string;
    whatsapp: string;
    category: { name: string };
  } | null;
}

export default function AdminRegistrationsPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [rejectionNotes, setRejectionNotes] = useState<Record<string, string>>({});
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const pagination = usePagination(registrations);

  async function fetchRegistrations(): Promise<Registration[]> {
    const response = await fetch("/api/admin/registrations");
    const responseText = await response.text();
    let data: { error?: string; registrations?: Registration[] };
    try {
      data = JSON.parse(responseText) as {
        error?: string;
        registrations?: Registration[];
      };
    } catch {
      throw new Error(
        `Server tidak mengirim respons valid (HTTP ${response.status}).`
      );
    }
    if (!response.ok) {
      throw new Error(data.error || "Gagal memuat pendaftaran");
    }
    if (!Array.isArray(data.registrations)) {
      throw new Error("Data antrean persetujuan dari server tidak valid.");
    }
    return data.registrations;
  }

  async function loadRegistrations() {
    setLoading(true);
    try {
      setRegistrations(await fetchRegistrations());
      setLoadError("");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Gagal memuat pendaftaran";
      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchRegistrations()
      .then((data) => {
        if (!active) return;
        setRegistrations(data);
        setLoadError("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message =
          error instanceof Error ? error.message : "Gagal memuat pendaftaran";
        setLoadError(message);
        toast.error(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function reviewRegistration(
    registration: Registration,
    decision: "APPROVE" | "REJECT"
  ) {
    const note = rejectionNotes[registration.id]?.trim() || "";
    if (decision === "REJECT" && note.length < 5) {
      toast.error("Isi alasan penolakan minimal 5 karakter.");
      return;
    }

    setReviewingId(registration.id);
    try {
      const response = await fetch("/api/admin/registrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: registration.id,
          decision,
          ...(decision === "REJECT" ? { note } : {}),
        }),
      });
      const responseText = await response.text();
      let data: { error?: string };
      try {
        data = JSON.parse(responseText) as { error?: string };
      } catch {
        throw new Error(
          `Server tidak mengirim respons valid (HTTP ${response.status}).`
        );
      }
      if (!response.ok) {
        throw new Error(data.error || "Gagal meninjau pendaftaran");
      }
      setRegistrations((current) =>
        current.filter((item) => item.id !== registration.id)
      );
      setSelectedRegistration(null);
      toast.success(
        decision === "APPROVE"
          ? `Pendaftaran ${registration.name} disetujui.`
          : `Pendaftaran ${registration.name} ditolak.`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal meninjau pendaftaran"
      );
    } finally {
      setReviewingId(null);
    }
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-5 border-b border-[#E4EBE5] pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#176B45]">
            <Clock3 className="h-3.5 w-3.5" />
            Verifikasi akun
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1B2921] sm:text-3xl">
            Persetujuan pendaftaran
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#7B887F]">
            Periksa identitas warga dan informasi usaha sebelum mengaktifkan
            akses ke portal desa.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-[#E3EAE4] bg-white p-3 shadow-sm">
          <span className="inline-flex h-11 min-w-11 items-center justify-center rounded-xl bg-[#EAF5EF] px-3 text-lg font-bold tabular-nums text-[#176B45]">
              {registrations.length}
          </span>
          <span className="max-w-24 text-xs leading-5 text-[#68766D]">
              permohonan menunggu
            </span>
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadRegistrations()}
            disabled={loading}
            className="rounded-xl border-[#DCE7DE] bg-white text-[#34463A] hover:bg-[#F3F8F4]"
          >
            <RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Muat ulang</span>
          </Button>
        </div>
      </header>

      {loadError && !registrations.length && !loading && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <p>{loadError}</p>
          <Button type="button" variant="outline" onClick={() => void loadRegistrations()}>
            Coba lagi
          </Button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-[#E6ECE7] bg-white p-12 text-sm text-[#7B887F]">
          <Loader2 className="h-5 w-5 animate-spin text-[#176B45]" />
          Memuat pendaftaran…
        </div>
      ) : registrations.length === 0 && !loadError ? (
        <div className="rounded-3xl border border-dashed border-[#C9D8CD] bg-white px-6 py-14 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF5EF] text-[#176B45]">
            <BadgeCheck className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-[#1B2921]">
            Semua permohonan sudah ditinjau
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7B887F]">
            Pendaftaran warga dan pelaku UMKM yang baru akan muncul di halaman ini.
          </p>
        </div>
      ) : (
        <section aria-label="Pendaftaran menunggu persetujuan" className="overflow-x-auto rounded-2xl border border-[#E3EAE4] bg-white">
          <table className="w-full min-w-[700px] border-collapse text-sm">
            <thead className="bg-[#F7FAF7] text-left text-xs uppercase tracking-wide text-[#68766D]">
              <tr>
                <th className="px-4 py-3 font-semibold">Pendaftar</th>
                <th className="px-4 py-3 font-semibold">Jenis Akun</th>
                <th className="px-4 py-3 font-semibold">Tanggal Daftar</th>
                <th className="px-4 py-3 text-right font-semibold">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6ECE7]">
              {pagination.pageItems.map((registration) => {
                const isUmkm = registration.role.code === "UMKM";
                return (
                  <tr key={registration.id} className="hover:bg-[#FCFDFC]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#1B2921]">{registration.name}</p>
                      <p className="break-all text-xs text-[#68766D]">
                        {registration.email}
                        {registration.phone ? ` · ${registration.phone}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={isUmkm ? "secondary" : "default"}>
                        {isUmkm ? "Pelaku UMKM" : "Warga"}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#68766D]">
                      {formatDate(registration.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedRegistration(registration)}
                      >
                        <Eye className="h-4 w-4" /> Detail
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Pagination
            page={pagination.page}
            pageCount={pagination.pageCount}
            totalItems={registrations.length}
            onPageChange={pagination.setPage}
          />
        </section>
      )}

      <FormModal
        open={Boolean(selectedRegistration)}
        title={selectedRegistration ? `Detail pendaftaran · ${selectedRegistration.name}` : "Detail pendaftaran"}
        onClose={() => setSelectedRegistration(null)}
      >
        {selectedRegistration && (() => {
          const registration = selectedRegistration;
          const isUmkm = registration.role.code === "UMKM";
          const isReviewing = reviewingId === registration.id;
          return (
            <div className="space-y-5 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={isUmkm ? "secondary" : "default"}>
                  {isUmkm ? "Pelaku UMKM" : "Warga"}
                </Badge>
                <span className="text-xs text-[#87938B]">
                  Mendaftar {formatDate(registration.createdAt)}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#F7FAF7] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#7B887F]">Email</p>
                  <p className="mt-1 break-all text-sm font-semibold text-[#263B2E]">{registration.email}</p>
                </div>
                <div className="rounded-xl bg-[#F7FAF7] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#7B887F]">Telepon</p>
                  <p className="mt-1 text-sm font-semibold text-[#263B2E]">{registration.phone || "Belum diisi"}</p>
                </div>
                <div className="rounded-xl bg-[#F7FAF7] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#7B887F]">NIK</p>
                  <p className="mt-1 font-mono text-sm font-semibold tracking-wide text-[#263B2E]">
                    {registration.nik || "Belum diisi"}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F7FAF7] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#7B887F]">Wilayah RT / RW</p>
                  <p className="mt-1 text-sm font-semibold text-[#263B2E]">
                    RT {registration.rt || "—"} / RW {registration.rw || "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F7FAF7] p-3.5 sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#7B887F]">Alamat domisili</p>
                  <p className="mt-1 flex items-start gap-2 text-sm leading-6 text-[#263B2E]">
                    <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#176B45]" />
                    {registration.address || "Belum diisi"}
                  </p>
                </div>
              </div>

              {isUmkm && registration.umkmProfile && (
                <div className="rounded-2xl border border-[#E9E0D4] bg-[#FBF8F3] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#8A5A24]">Profil usaha</p>
                      <h3 className="mt-1 font-bold text-[#3D3021]">{registration.umkmProfile.name}</h3>
                    </div>
                    <Badge variant="secondary" className="bg-white text-[#684A29]">
                      {registration.umkmProfile.category.name}
                    </Badge>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#685A49]">
                    {registration.umkmProfile.description}
                  </p>
                  <p className="mt-3 text-xs leading-5 text-[#756957]">
                    {registration.umkmProfile.location} · WhatsApp {registration.umkmProfile.whatsapp}
                  </p>
                </div>
              )}

              <div className="space-y-3 border-t border-[#EDF1EE] pt-4">
                <div>
                  <label
                    htmlFor={`rejection-note-${registration.id}`}
                    className="mb-1.5 block text-xs font-semibold text-[#58665D]"
                  >
                    Catatan jika ditolak
                  </label>
                  <Textarea
                    id={`rejection-note-${registration.id}`}
                    rows={3}
                    maxLength={1000}
                    value={rejectionNotes[registration.id] || ""}
                    onChange={(event) =>
                      setRejectionNotes((current) => ({
                        ...current,
                        [registration.id]: event.target.value,
                      }))
                    }
                    placeholder="Jelaskan data yang perlu diperbaiki pemohon"
                    className="resize-y rounded-xl border-[#DCE7DE] bg-white"
                  />
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isReviewing}
                    onClick={() => void reviewRegistration(registration, "REJECT")}
                    className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                  >
                    {isReviewing ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                    Tolak
                  </Button>
                  <Button
                    type="button"
                    disabled={isReviewing}
                    onClick={() => void reviewRegistration(registration, "APPROVE")}
                    className="bg-[#176B45] text-white hover:bg-[#135838]"
                  >
                    {isReviewing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    Setujui akun
                  </Button>
                </div>
              </div>
            </div>
          );
        })()}
      </FormModal>
    </div>
  );
}
