"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Save, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export default function AdminPengaturanPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [profile, setProfile] = useState({
    villageName: "",
    district: "",
    regency: "",
    province: "",
    tagline: "",
    heroVideoUrl: "",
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

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((sData) => {
        if (sData.profile) setProfile(sData.profile);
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

  async function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = "";
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      toast.error("Ukuran video sebelum kompresi maksimal 50 MB");
      return;
    }

    setUploadingVideo(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Gagal mengunggah video");
        return;
      }
      setProfile((current) => ({ ...current, heroVideoUrl: data.url }));
      toast.success("Video splash berhasil diunggah");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengunggah video");
    } finally {
      setUploadingVideo(false);
    }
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
          Pengaturan Profil Desa
        </h1>
        <p className="text-sm text-[#7B887F]">
          Kelola identitas desa, pengaturan tampilan, dan kontak resmi.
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
            <Label>Tagline halaman utama</Label>
            <Input
              required
              value={profile.tagline}
              onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
              placeholder="Contoh: Desa Mulyoagung, tumbuh bersama masyarakat"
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

        <div className="space-y-2 rounded-xl border border-[#E6ECE7] bg-[#F8FAF7] p-4">
          <Label>Video latar splash (opsional)</Label>
          <p className="text-xs text-[#7B887F]">
            Jika belum diunggah, slideshow gambar tetap dipakai. Video MP4/WEBM otomatis dikompres ke MP4 720p; ukuran awal maksimal 50 MB.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#E6ECE7] bg-white px-4 text-sm font-semibold text-[#176B45] hover:bg-[#EAF5EF]">
              {uploadingVideo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              Unggah video
              <input
                type="file"
                accept="video/mp4,video/webm"
                className="hidden"
                onChange={handleVideoUpload}
                disabled={uploadingVideo}
              />
            </label>
            {profile.heroVideoUrl && (
              <button
                type="button"
                onClick={() => setProfile({ ...profile, heroVideoUrl: "" })}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 text-sm text-red-700 hover:bg-red-100"
              >
                <X className="h-4 w-4" />
                Hapus video
              </button>
            )}
          </div>
          {profile.heroVideoUrl && (
            <video
              controls
              preload="metadata"
              className="mt-3 max-h-64 w-full rounded-xl bg-black"
            >
              <source src={profile.heroVideoUrl} />
            </video>
          )}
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

    </div>
  );
}
