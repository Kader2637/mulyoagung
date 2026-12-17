"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

type CitizenProfile = {
  name: string;
  email: string;
  phone: string | null;
};

export function MasyarakatProfile() {
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/account/profile");
        const data = await response.json();
        if (response.status === 403) {
          setDisabled(true);
          return;
        }
        if (!response.ok) {
          throw new Error(data.error || "Gagal memuat profil");
        }
        setProfile(data.profile);
      } catch (loadError) {
        setError(
          loadError instanceof Error ? loadError.message : "Gagal memuat profil"
        );
      } finally {
        setLoading(false);
      }
    }

    void loadProfile();
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profile.name, phone: profile.phone }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan profil");
      setProfile(data.profile);
      toast.success("Profil berhasil diperbarui");
    } catch (saveError) {
      toast.error(
        saveError instanceof Error ? saveError.message : "Gagal menyimpan profil"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#176B45]">
          Akun Masyarakat
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#1B2921]">
          Profil Saya
        </h1>
        <p className="mt-2 text-sm text-[#7B887F]">
          Perbarui informasi kontak yang digunakan untuk layanan desa.
        </p>
      </header>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E6ECE7] bg-white p-10 text-sm text-[#7B887F]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Memuat profil…
        </div>
      ) : disabled ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Pengelolaan profil akun sedang dinonaktifkan oleh pengelola desa.
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          {error}
        </div>
      ) : profile ? (
        <form
          onSubmit={save}
          className="space-y-5 rounded-2xl border border-[#E6ECE7] bg-white p-5 sm:p-7"
        >
          <div className="flex items-center gap-3 border-b border-[#EDF1EE] pb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5EF] text-[#176B45]">
              <UserRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-bold text-[#1B2921]">Informasi akun</h2>
              <p className="mt-1 text-xs text-[#7B887F]">
                Email akun tidak dapat diubah dari halaman ini.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="citizen-name">Nama lengkap</Label>
              <Input
                id="citizen-name"
                value={profile.name}
                onChange={(event) =>
                  setProfile({ ...profile, name: event.target.value })
                }
                minLength={2}
                maxLength={100}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="citizen-phone">Nomor telepon</Label>
              <Input
                id="citizen-phone"
                type="tel"
                value={profile.phone || ""}
                onChange={(event) =>
                  setProfile({ ...profile, phone: event.target.value })
                }
                maxLength={30}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="citizen-email">Email</Label>
              <Input id="citizen-email" type="email" value={profile.email} readOnly />
            </div>
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Simpan profil
          </Button>
        </form>
      ) : null}
    </div>
  );
}
