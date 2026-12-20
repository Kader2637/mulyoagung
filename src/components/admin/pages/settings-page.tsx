"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Save, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function AdminPengaturanPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    villageName: "",
    district: "",
    regency: "",
    province: "",
    tagline: "",
    description: "",
    vision: "",
    mission: "",
    history: "",
    address: "",
    email: "",
    phone: "",
    whatsapp: "",
    latitude: -6.914744,
    longitude: 107.717613,
    isDemoData: true,
  });

  const [users, setUsers] = useState<
    {
      id: string;
      name: string;
      email: string;
      role: { code: string; name: string };
    }[]
  >([]);
  const [unownedUmkms, setUnownedUmkms] = useState<
    { id: string; name: string }[]
  >([]);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    roleCode: "PETUGAS_DESA",
    umkmId: "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/settings").then((r) => r.json()),
      fetch("/api/admin/users").then((r) => (r.ok ? r.json() : { users: [] })),
      fetch("/api/admin/umkm").then((r) => (r.ok ? r.json() : { umkms: [] })),
    ])
      .then(([sData, uData, mData]) => {
        if (sData.profile) setProfile(sData.profile);
        setUsers(uData.users || []);
        setUnownedUmkms(
          (mData.umkms || [])
            .filter((business: { ownerId?: string | null }) => !business.ownerId)
            .map((business: { id: string; name: string }) => ({
              id: business.id,
              name: business.name,
            }))
        );
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal menyimpan profil");
        return;
      }
      toast.success("Profil & pengaturan desa disimpan");
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Gagal menambah pengguna");
      return;
    }
    toast.success("Pengguna baru ditambahkan");
    setUsers((prev) => [data.user, ...prev]);
    setNewUser({ name: "", email: "", password: "", roleCode: "PETUGAS_DESA", umkmId: "" });
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E6ECE7] bg-white p-8 text-center text-sm text-[#7B887F]">
        Memuat pengaturan...
      </div>
    );
  }

  return (
    <div className="space-y-8 w-full">
      <div>
        <h1 className="text-2xl font-bold text-[#1B2921]">
          Pengaturan Profil Desa & Pengguna
        </h1>
        <p className="text-sm text-[#7B887F]">
          Kelola identitas desa, kontak resmi, serta akun petugas, masyarakat,
          dan UMKM.
        </p>
      </div>

      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-[#1B2921] border-b border-[#E6ECE7] pb-3">
          Identitas & Kontak Desa
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Nama Desa</Label>
            <Input
              required
              value={profile.villageName}
              onChange={(e) =>
                setProfile({ ...profile, villageName: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Kecamatan</Label>
            <Input
              required
              value={profile.district}
              onChange={(e) =>
                setProfile({ ...profile, district: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Kabupaten / Kota</Label>
            <Input
              required
              value={profile.regency}
              onChange={(e) =>
                setProfile({ ...profile, regency: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Provinsi</Label>
            <Input
              required
              value={profile.province}
              onChange={(e) =>
                setProfile({ ...profile, province: e.target.value })
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Email Resmi</Label>
            <Input
              type="email"
              required
              value={profile.email}
              onChange={(e) =>
                setProfile({ ...profile, email: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Telepon Kantor</Label>
            <Input
              required
              value={profile.phone}
              onChange={(e) =>
                setProfile({ ...profile, phone: e.target.value })
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Alamat Kantor Desa</Label>
          <Input
            required
            value={profile.address}
            onChange={(e) =>
              setProfile({ ...profile, address: e.target.value })
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label>Deskripsi Singkat Desa</Label>
          <Textarea
            rows={2}
            value={profile.description}
            onChange={(e) =>
              setProfile({ ...profile, description: e.target.value })
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label>Visi Desa</Label>
          <Textarea
            rows={2}
            value={profile.vision}
            onChange={(e) => setProfile({ ...profile, vision: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Misi Desa</Label>
          <Textarea
            rows={3}
            value={profile.mission}
            onChange={(e) =>
              setProfile({ ...profile, mission: e.target.value })
            }
          />
        </div>

        <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={profile.isDemoData}
            onChange={(e) =>
              setProfile({ ...profile, isDemoData: e.target.checked })
            }
          />
          Tampilkan label &ldquo;Data Demo&rdquo; pada halaman publik
        </label>

        <div>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Simpan Pengaturan Desa
          </Button>
        </div>
      </form>

      {/* Manajemen Pengguna */}
      {(
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-5">
          <h2 className="text-base font-bold text-[#1B2921] border-b border-[#E6ECE7] pb-3">
            Manajemen Akun Perangkat Desa
          </h2>

          <form
            onSubmit={handleCreateUser}
            className="grid grid-cols-1 gap-3 sm:grid-cols-4 items-end rounded-xl border border-[#E6ECE7] bg-[#F8FAF7] p-4"
          >
            <div className="space-y-1">
              <Label>Nama</Label>
              <Input
                required
                placeholder="Nama lengkap"
                value={newUser.name}
                onChange={(e) =>
                  setNewUser({ ...newUser, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input
                type="email"
                required
                placeholder="petugas@desa.id"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Kata Sandi (min. 8)</Label>
              <Input
                type="password"
                required
                minLength={8}
                value={newUser.password}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
              />
            </div>
            <div className="flex gap-2">
              <select
                value={newUser.roleCode}
                onChange={(e) =>
                  setNewUser({
                    ...newUser,
                    roleCode: e.target.value,
                    umkmId: "",
                  })
                }
                className="h-11 rounded-xl border border-[#E6ECE7] bg-white px-2.5 text-xs"
              >
                <option value="PETUGAS_DESA">Petugas Desa</option>
                <option value="MASYARAKAT">Masyarakat</option>
                <option value="UMKM">UMKM</option>
              </select>
              {newUser.roleCode === "UMKM" && (
                <select
                  required
                  value={newUser.umkmId}
                  onChange={(e) => setNewUser({ ...newUser, umkmId: e.target.value })}
                  className="h-11 min-w-32 rounded-xl border border-[#E6ECE7] bg-white px-2.5 text-xs"
                >
                  <option value="">Pilih usaha</option>
                  {unownedUmkms.map((business) => (
                    <option key={business.id} value={business.id}>
                      {business.name}
                    </option>
                  ))}
                </select>
              )}
              <Button type="submit" size="icon" title="Tambah Akun">
                <UserPlus className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {users.length === 0 && (
            <p className="text-sm text-[#7B887F]">Belum ada akun tambahan.</p>
          )}

          <div className="space-y-2">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-xl border border-[#E6ECE7] p-3.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#1B2921]">{u.name}</p>
                  <p className="text-xs text-[#7B887F]">{u.email}</p>
                </div>
                <Badge>{u.role.name}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
