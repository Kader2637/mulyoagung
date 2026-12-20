
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Download, Eye, Loader2, Plus, Search, Upload, UserRoundPlus } from "lucide-react";
import { FormModal } from "@/components/admin/form-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { formatDate } from "@/lib/utils";

interface UserRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  mustChangePassword: boolean;
  registrationStatus: string;
  createdAt: string;
  role: { code: string; name: string };
}

interface UnownedBusiness {
  id: string;
  name: string;
}

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  password: "",
  roleCode: "PETUGAS_DESA",
  umkmId: "",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [businesses, setBusinesses] = useState<UnownedBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const fetchUsersData = useCallback(async () => {
      const [usersResponse, businessesResponse] = await Promise.all([
        fetch("/api/admin/users"),
        fetch("/api/admin/umkm"),
      ]);
      const [usersData, businessesData] = await Promise.all([
        usersResponse.json(),
        businessesResponse.json(),
      ]);
      if (!usersResponse.ok) throw new Error(usersData.error || "Gagal memuat pengguna");
      if (!businessesResponse.ok) throw new Error(businessesData.error || "Gagal memuat profil UMKM");
      return {
        users: usersData.users || [],
        businesses:
        (businessesData.umkms || [])
          .filter((business: { ownerId?: string | null }) => !business.ownerId)
          .map((business: UnownedBusiness) => ({ id: business.id, name: business.name })),
      };
  }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const data = await fetchUsersData();
      setUsers(data.users);
      setBusinesses(data.businesses);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memuat data pengguna");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetchUsersData()
      .then((data) => {
        if (active) {
          setUsers(data.users);
          setBusinesses(data.businesses);
        }
      })
      .catch((error: unknown) => {
        if (active) toast.error(error instanceof Error ? error.message : "Gagal memuat data pengguna");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [fetchUsersData]);

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email} ${user.role.name}`
      .toLocaleLowerCase("id-ID")
      .includes(search.trim().toLocaleLowerCase("id-ID"))
  );
  const pagination = usePagination(filteredUsers);

  async function createUser(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menambahkan pengguna");
      toast.success("Akun pengguna berhasil dibuat");
      setForm(EMPTY_FORM);
      setShowForm(false);
      await loadUsers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menambahkan pengguna");
    } finally {
      setSaving(false);
    }
  }

  async function importWorkbook(file?: File) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran file Excel maksimal 5 MB");
      return;
    }
    const body = new FormData();
    body.append("file", file);
    setSaving(true);
    try {
      const response = await fetch("/api/admin/users/import", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) {
        const rowErrors = Array.isArray(data.rowErrors) ? ` ${data.rowErrors.slice(0, 5).join(" · ")}` : "";
        throw new Error(`${data.error || "Gagal mengimpor Excel"}${rowErrors}`);
      }
      toast.success(`${data.imported} akun berhasil diimpor. Kata sandi awal adalah tanggal lahir (ddmmyyyy).`);
      await loadUsers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengimpor Excel");
    } finally {
      setSaving(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">Manajemen Pengguna</h1>
          <p className="mt-1 text-sm text-[#7B887F]">
            Kelola akun warga, petugas, dan pelaku UMKM. Akun impor wajib mengganti kata sandi saat login pertama.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/users/template"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DCE7DE] bg-white px-3 text-sm font-medium text-[#34463A] hover:bg-[#F3F8F4]"
          >
            <Download className="h-4 w-4" /> Template Excel
          </a>
          <input
            ref={fileInput}
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="hidden"
            onChange={(event) => void importWorkbook(event.currentTarget.files?.[0])}
            disabled={saving}
          />
          <Button type="button" variant="outline" disabled={saving} onClick={() => fileInput.current?.click()}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Impor Excel
          </Button>
          <Button type="button" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" /> Tambah
          </Button>
        </div>
      </header>

      <FormModal open={showForm} title="Tambah" onClose={() => setShowForm(false)}>
        <form onSubmit={createUser} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Nama lengkap</Label>
              <Input required minLength={3} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Telepon (opsional)</Label>
              <Input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Kata sandi awal (min. 8)</Label>
              <Input type="password" required minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Jenis akun</Label>
              <select
                value={form.roleCode}
                onChange={(event) => setForm({ ...form, roleCode: event.target.value, umkmId: "" })}
                className="h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3 text-sm"
              >
                <option value="PETUGAS_DESA">Petugas Desa</option>
                <option value="MASYARAKAT">Masyarakat</option>
                <option value="UMKM">UMKM</option>
              </select>
            </div>
            {form.roleCode === "UMKM" && (
              <div className="space-y-1.5">
                <Label>Profil usaha</Label>
                <select
                  required
                  value={form.umkmId}
                  onChange={(event) => setForm({ ...form, umkmId: event.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3 text-sm"
                >
                  <option value="">Pilih profil usaha</option>
                  {businesses.map((business) => <option key={business.id} value={business.id}>{business.name}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 border-t border-[#E6ECE7] pt-4">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Buat akun
            </Button>
          </div>
        </form>
      </FormModal>

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E6ECE7] bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#34463A]">
          <UserRoundPlus className="h-4 w-4 text-[#176B45]" />
          {users.length} akun terdaftar
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B887F]" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama, email, role..." className="pl-9" />
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-10 text-center text-sm text-[#7B887F]">Memuat pengguna...</div>
      ) : filteredUsers.length === 0 ? (
        <EmptyState title="Pengguna tidak ditemukan" description={users.length ? "Coba kata pencarian lain." : "Akun pengguna akan muncul setelah dibuat atau diimpor."} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E6ECE7] bg-white">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead className="bg-[#F8FAF7] text-left text-xs uppercase tracking-wide text-[#68766D]">
              <tr>
                <th className="px-4 py-3 font-semibold">Nama / Email</th>
                <th className="px-4 py-3 font-semibold">Jenis Akun</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Tanggal Dibuat</th>
                <th className="px-4 py-3 text-right font-semibold">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6ECE7]">
              {pagination.pageItems.map((user) => (
                <tr key={user.id} className="hover:bg-[#FCFDFC]">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#1B2921]">{user.name}</p>
                    <p className="break-all text-xs text-[#7B887F]">{user.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="secondary">{user.role.name}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant={user.isActive ? "success" : "destructive"}>
                        {user.isActive ? user.registrationStatus : "Nonaktif"}
                      </Badge>
                      {user.mustChangePassword && (
                        <Badge variant="warning">Wajib ganti sandi</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-[#68766D]">
                    {formatDate(user.createdAt, true)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedUser(user)}
                    >
                      <Eye className="h-4 w-4" /> Detail
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={pagination.page}
            pageCount={pagination.pageCount}
            totalItems={filteredUsers.length}
            onPageChange={pagination.setPage}
          />
        </div>
      )}

      <FormModal
        open={Boolean(selectedUser)}
        title="Detail pengguna"
        onClose={() => setSelectedUser(null)}
      >
        {selectedUser && (
          <div className="space-y-5 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#F8FAF7] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Nama</p>
                <p className="mt-1 font-semibold text-[#1B2921]">{selectedUser.name}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF7] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Jenis akun</p>
                <p className="mt-1 font-semibold text-[#1B2921]">{selectedUser.role.name}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF7] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Email</p>
                <p className="mt-1 break-all font-medium text-[#1B2921]">{selectedUser.email}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF7] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Telepon</p>
                <p className="mt-1 font-medium text-[#1B2921]">{selectedUser.phone || "Belum diisi"}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF7] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Status akun</p>
                <p className="mt-1 font-medium text-[#1B2921]">
                  {selectedUser.isActive ? selectedUser.registrationStatus : "Nonaktif"}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8FAF7] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Dibuat</p>
                <p className="mt-1 font-medium text-[#1B2921]">
                  {formatDate(selectedUser.createdAt, true)}
                </p>
              </div>
            </div>
            {selectedUser.mustChangePassword && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                Pengguna wajib mengganti kata sandi saat login berikutnya.
              </p>
            )}
          </div>
        )}
      </FormModal>
    </div>
  );
}
