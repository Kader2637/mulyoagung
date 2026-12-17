"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

interface ServiceRow {
  id: string;
  title: string;
  estimatedTime: string;
  fee: string;
  requirements: { id: string; title: string }[];
}

interface RequestRow {
  id: string;
  requestCode: string;
  applicantName: string;
  nik: string;
  phone: string;
  notes: string | null;
  status: string;
  createdAt: string;
  service: { title: string };
}

export default function AdminLayananPage() {
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/services");
      const data = await res.json();
      setServices(data.services || []);
      setRequests(data.requests || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/admin/services")
      .then((r) => r.json())
      .then((d) => {
        setServices(d.services || []);
        setRequests(d.requests || []);
      })
      .finally(() => setLoading(false));
  }, []);

  async function updateRequestStatus(id: string, status: string) {
    const res = await fetch(`/api/admin/services/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success("Status pengajuan pelayanan diperbarui");
      await loadData();
    } else {
      toast.error("Gagal memperbarui status");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#1B2921]">
          Layanan Administrasi & Pengajuan Awal
        </h1>
        <p className="text-sm text-[#7B887F]">
          Pantau pengajuan awal warga dan kelola informasi layanan administrasi
          desa.
        </p>
      </div>

      {/* Daftar Pengajuan Awal Warga */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-[#1B2921]">
          Antrean Pengajuan Awal Warga ({requests.length})
        </h2>

        {loading ? (
          <div className="rounded-2xl border border-[#E6ECE7] bg-white p-8 text-center text-sm text-[#7B887F]">
            Memuat data layanan...
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl border border-[#E6ECE7] bg-white p-8 text-center text-sm text-[#7B887F]">
            Belum ada pengajuan awal dari masyarakat.
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#E6ECE7] bg-white p-5"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#176B45]">
                      {req.requestCode}
                    </span>
                    <Badge variant="secondary">{req.service.title}</Badge>
                    <span className="text-xs text-[#7B887F]">
                      {formatDate(req.createdAt, true)}
                    </span>
                  </div>
                  <p className="font-semibold text-[#1B2921]">
                    {req.applicantName} (NIK: {req.nik})
                  </p>
                  <p className="text-xs text-[#7B887F]">
                    HP: {req.phone} {req.notes ? `• Catatan: ${req.notes}` : ""}
                  </p>
                </div>

                <select
                  value={req.status}
                  onChange={(e) => updateRequestStatus(req.id, e.target.value)}
                  className="h-10 rounded-xl border border-[#E6ECE7] bg-[#F8FAF7] px-3 text-xs font-semibold text-[#1B2921]"
                >
                  <option value="MENUNGGU_VERIFIKASI">
                    MENUNGGU_VERIFIKASI
                  </option>
                  <option value="DIVERIFIKASI">DIVERIFIKASI</option>
                  <option value="SIAP_DIAMBIL">SIAP_DIAMBIL</option>
                  <option value="SELESAI">SELESAI</option>
                  <option value="DITOLAK">DITOLAK</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Katalog Layanan */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-[#1B2921]">
          Informasi Layanan Terdaftar
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {services.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl border border-[#E6ECE7] bg-white p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[#1B2921]">{s.title}</h3>
                <Badge>{s.fee}</Badge>
              </div>
              <p className="text-xs text-[#7B887F]">
                Estimasi: {s.estimatedTime} • {s.requirements.length} dokumen
                syarat
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
