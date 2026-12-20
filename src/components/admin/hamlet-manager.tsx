"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { FormModal } from "@/components/admin/form-modal";
import { SafeImage } from "@/components/ui/safe-image";

type ContentResource = "statistics" | "gallery" | "news" | "potentials" | "agendas";
type FormValue = string | boolean;
type ContentItem = {
  id: string;
  [key: string]: string | number | boolean | null | undefined;
};
type HamletData = {
  id: string;
  name: string;
  slug: string;
  description: string;
  coverImageUrl: string | null;
  websiteUrl: string | null;
  headName: string | null;
  address: string | null;
  location: string | null;
  areaHectares: number | null;
  population: number;
  householdCount: number;
  latitude: number | null;
  longitude: number | null;
  isPublished: boolean;
  isDemoData: boolean;
};
type ContentData = Record<ContentResource, ContentItem[]>;
type Field = {
  key: string;
  label: string;
  type?: "number" | "textarea" | "checkbox" | "date";
  required?: boolean;
};

const TABS: { key: "profile" | ContentResource; label: string }[] = [
  { key: "profile", label: "Profil & Pengaturan" },
  { key: "statistics", label: "Statistik" },
  { key: "gallery", label: "Galeri" },
  { key: "news", label: "Berita" },
  { key: "potentials", label: "Potensi" },
  { key: "agendas", label: "Kegiatan" },
];

const FIELDS: Record<ContentResource, Field[]> = {
  statistics: [
    { key: "label", label: "Nama statistik", required: true },
    { key: "value", label: "Nilai", type: "number", required: true },
    { key: "unit", label: "Satuan" },
    { key: "displayOrder", label: "Urutan", type: "number" },
  ],
  gallery: [
    { key: "title", label: "Judul foto", required: true },
    { key: "caption", label: "Keterangan", type: "textarea" },
    { key: "imageUrl", label: "URL/path foto", required: true },
    { key: "isPublished", label: "Tampilkan di website publik", type: "checkbox" },
  ],
  news: [
    { key: "title", label: "Judul berita", required: true },
    { key: "category", label: "Kategori", required: true },
    { key: "excerpt", label: "Ringkasan", type: "textarea", required: true },
    { key: "content", label: "Isi berita", type: "textarea", required: true },
    { key: "imageUrl", label: "URL/path gambar" },
    { key: "isPublished", label: "Terbitkan di website publik", type: "checkbox" },
  ],
  potentials: [
    { key: "title", label: "Nama potensi", required: true },
    { key: "category", label: "Kategori", required: true },
    { key: "summary", label: "Ringkasan", type: "textarea", required: true },
    { key: "description", label: "Deskripsi", type: "textarea", required: true },
    { key: "location", label: "Lokasi" },
    { key: "imageUrl", label: "URL/path gambar" },
    { key: "isPublished", label: "Tampilkan di website publik", type: "checkbox" },
  ],
  agendas: [
    { key: "title", label: "Nama kegiatan", required: true },
    { key: "category", label: "Kategori", required: true },
    { key: "description", label: "Deskripsi", type: "textarea", required: true },
    { key: "imageUrl", label: "Foto kegiatan" },
    { key: "location", label: "Lokasi", required: true },
    { key: "eventDate", label: "Tanggal", type: "date", required: true },
    { key: "startTime", label: "Waktu mulai", required: true },
    { key: "endTime", label: "Waktu selesai" },
    { key: "isPublished", label: "Tampilkan di website publik", type: "checkbox" },
  ],
};

const DEFAULT_FORMS: Record<ContentResource, Record<string, FormValue>> = {
  statistics: { label: "", value: "0", unit: "", displayOrder: "0" },
  gallery: { title: "", caption: "", imageUrl: "", isPublished: false },
  news: { title: "", category: "Berita Dusun", excerpt: "", content: "", imageUrl: "", isPublished: false },
  potentials: { title: "", category: "Potensi Lokal", summary: "", description: "", location: "", imageUrl: "", isPublished: false },
  agendas: { title: "", category: "Kegiatan Masyarakat", description: "", imageUrl: "", location: "", eventDate: "", startTime: "", endTime: "", isPublished: false },
};

const PROFILE_FIELDS: Field[] = [
  { key: "name", label: "Nama dusun", required: true },
  { key: "headName", label: "Kepala dusun" },
  { key: "location", label: "Informasi lokasi/wilayah" },
  { key: "address", label: "Alamat/keterangan wilayah" },
  { key: "areaHectares", label: "Luas wilayah (hektare)", type: "number" },
  { key: "population", label: "Jumlah penduduk", type: "number", required: true },
  { key: "householdCount", label: "Jumlah kepala keluarga", type: "number", required: true },
  { key: "latitude", label: "Latitude", type: "number" },
  { key: "longitude", label: "Longitude", type: "number" },
  { key: "coverImageUrl", label: "URL/path foto cover" },
  { key: "websiteUrl", label: "Website resmi (opsional)" },
  { key: "description", label: "Profil dan deskripsi", type: "textarea", required: true },
  { key: "isPublished", label: "Tampilkan halaman dusun di website publik", type: "checkbox" },
  { key: "isDemoData", label: "Tandai sebagai data demo", type: "checkbox" },
];

function getEmptyProfile(): Record<string, FormValue> {
  return {
    name: "",
    headName: "",
    location: "",
    address: "",
    areaHectares: "",
    population: "0",
    householdCount: "0",
    latitude: "",
    longitude: "",
    coverImageUrl: "",
    websiteUrl: "",
    description: "",
    isPublished: false,
  };
}

function toProfileForm(hamlet: HamletData) {
  return {
    name: hamlet.name,
    headName: hamlet.headName || "",
    location: hamlet.location || "",
    address: hamlet.address || "",
    areaHectares: hamlet.areaHectares === null ? "" : String(hamlet.areaHectares),
    population: String(hamlet.population),
    householdCount: String(hamlet.householdCount),
    latitude: hamlet.latitude === null ? "" : String(hamlet.latitude),
    longitude: hamlet.longitude === null ? "" : String(hamlet.longitude),
    coverImageUrl: hamlet.coverImageUrl || "",
    websiteUrl: hamlet.websiteUrl || "",
    description: hamlet.description,
    isPublished: hamlet.isPublished,
    isDemoData: hamlet.isDemoData,
  } satisfies Record<string, FormValue>;
}

function toContentForm(resource: ContentResource, item: ContentItem) {
  const form = { ...DEFAULT_FORMS[resource] };
  for (const field of FIELDS[resource]) {
    const value = item[field.key];
    form[field.key] =
      field.type === "checkbox"
        ? Boolean(value)
        : field.key === "eventDate" && typeof value === "string"
          ? value.slice(0, 10)
          : value === null || value === undefined
            ? ""
            : String(value);
  }
  return form;
}

function asNumber(value: FormValue | undefined): number {
  return typeof value === "string" && value.trim() !== "" ? Number(value) : 0;
}

function optionalNumber(value: FormValue | undefined): number | null {
  return typeof value === "string" && value.trim() !== "" ? Number(value) : null;
}

export function HamletManager({
  hamletId,
  basePath,
}: {
  hamletId: string;
  basePath: "/superadmin";
}) {
  const [hamlet, setHamlet] = useState<HamletData | null>(null);
  const [content, setContent] = useState<ContentData | null>(null);
  const [activeTab, setActiveTab] = useState<"profile" | ContentResource>("profile");
  const [profileForm, setProfileForm] = useState<Record<string, FormValue>>(getEmptyProfile);
  const [contentForm, setContentForm] = useState<Record<string, FormValue>>({});
  const [editingContentId, setEditingContentId] = useState<string | null>(null);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [showContentForm, setShowContentForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    const [hamletResponse, contentResponse] = await Promise.all([
      fetch(`/api/admin/dusun/${hamletId}`),
      fetch(`/api/admin/dusun/${hamletId}/content`),
    ]);
    const hamletData = await hamletResponse.json();
    const contentData = await contentResponse.json();
    if (!hamletResponse.ok) throw new Error(hamletData.error || "Gagal memuat dusun");
    if (!contentResponse.ok) throw new Error(contentData.error || "Gagal memuat konten dusun");
    setHamlet(hamletData.hamlet);
    setProfileForm(toProfileForm(hamletData.hamlet));
    setContent(contentData);
  }

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(`/api/admin/dusun/${hamletId}`),
      fetch(`/api/admin/dusun/${hamletId}/content`),
    ])
      .then(async ([hamletResponse, contentResponse]) => {
        const [hamletData, contentData] = await Promise.all([
          hamletResponse.json(),
          contentResponse.json(),
        ]);
        if (!hamletResponse.ok) throw new Error(hamletData.error || "Gagal memuat dusun");
        if (!contentResponse.ok) throw new Error(contentData.error || "Gagal memuat konten dusun");
        if (!cancelled) {
          setHamlet(hamletData.hamlet);
          setProfileForm(toProfileForm(hamletData.hamlet));
          setContent(contentData);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) toast.error(error instanceof Error ? error.message : "Gagal memuat dusun");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [hamletId]);

  function setProfileField(key: string, value: FormValue) {
    setProfileForm((current) => ({ ...current, [key]: value }));
  }

  function setContentField(key: string, value: FormValue) {
    setContentForm((current) => ({ ...current, [key]: value }));
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...profileForm,
        areaHectares: optionalNumber(profileForm.areaHectares),
        population: asNumber(profileForm.population),
        householdCount: asNumber(profileForm.householdCount),
        latitude: optionalNumber(profileForm.latitude),
        longitude: optionalNumber(profileForm.longitude),
      };
      const response = await fetch(`/api/admin/dusun/${hamletId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan profil dusun");
      setHamlet(data.hamlet);
      setProfileForm(toProfileForm(data.hamlet));
      setShowProfileForm(false);
      toast.success("Profil dusun berhasil disimpan");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan profil dusun");
    } finally {
      setSaving(false);
    }
  }

  function openCreateContent() {
    if (activeTab === "profile") return;
    setEditingContentId(null);
    setContentForm({ ...DEFAULT_FORMS[activeTab] });
    setShowContentForm(true);
  }

  function openProfileEditor() {
    setProfileForm(toProfileForm(hamlet!));
    setShowProfileForm(true);
  }

  function openEditContent(resource: ContentResource, item: ContentItem) {
    setActiveTab(resource);
    setEditingContentId(item.id);
    setContentForm(toContentForm(resource, item));
    setShowContentForm(true);
  }

  async function saveContent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeTab === "profile") return;
    setSaving(true);
    try {
      const payload: Record<string, FormValue | number> = { resource: activeTab, ...contentForm };
      if (activeTab === "statistics") {
        payload.value = asNumber(contentForm.value);
        payload.displayOrder = asNumber(contentForm.displayOrder);
      }
      const url = editingContentId
        ? `/api/admin/dusun/${hamletId}/content/${editingContentId}?resource=${activeTab}`
        : `/api/admin/dusun/${hamletId}/content`;
      const response = await fetch(url, {
        method: editingContentId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan konten");
      toast.success("Konten dusun berhasil disimpan");
      setShowContentForm(false);
      setEditingContentId(null);
      await loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan konten");
    } finally {
      setSaving(false);
    }
  }

  async function deleteContent(resource: ContentResource, item: ContentItem) {
    const title = String(item.title || item.label || item.key || "konten ini");
    if (!confirm(`Hapus ${title}?`)) return;
    try {
      const response = await fetch(
        `/api/admin/dusun/${hamletId}/content/${item.id}?resource=${resource}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menghapus konten");
      toast.success("Konten dusun berhasil dihapus");
      await loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus konten");
    }
  }

  if (loading) {
    return <div className="flex justify-center rounded-2xl border border-[#E6ECE7] bg-white p-12"><Loader2 className="h-6 w-6 animate-spin text-[#176B45]" /></div>;
  }
  if (!hamlet || !content) {
    return <div className="rounded-2xl border border-red-200 bg-white p-8 text-sm text-red-700">Data dusun tidak dapat dimuat. Muat ulang halaman atau periksa koneksi database.</div>;
  }

  const activeResource = activeTab === "profile" ? null : activeTab;
  const activeItems = activeResource ? content[activeResource] : [];
  const activeFields = activeResource ? FIELDS[activeResource] : [];

  return (
    <div className="space-y-6">
      <div>
        <Link href={`${basePath}/dusun`} className="inline-flex items-center gap-2 text-sm font-medium text-[#176B45] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Manajemen Dusun
        </Link>
        <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-[#1B2921]">{hamlet.name}</h1>
              <Badge className={hamlet.isPublished ? "" : "bg-slate-100 text-slate-600"}>{hamlet.isPublished ? "Publik" : "Draft"}</Badge>
            </div>
            <p className="mt-1 text-sm text-[#7B887F]">Kelola profil, statistik, galeri, berita, potensi, dan kegiatan dusun.</p>
          </div>
          {activeResource && (
            <Button onClick={openCreateContent}><Plus className="h-4 w-4" /> Tambah {TABS.find((tab) => tab.key === activeResource)?.label}</Button>
          )}
        </div>
      </div>

      <nav className="flex gap-6 overflow-x-auto border-b border-[#E6ECE7]" aria-label="Bagian data dusun">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => { setActiveTab(tab.key); setShowContentForm(false); }}
            aria-current={activeTab === tab.key ? "page" : undefined}
            className={`shrink-0 border-b-2 px-1 py-3 text-sm font-semibold transition-colors ${activeTab === tab.key ? "border-[#176B45] text-[#176B45]" : "border-transparent text-[#68766D] hover:border-[#C8D7CC] hover:text-[#1B2921]"}`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === "profile" ? (
        <section className="grid gap-6 rounded-2xl border border-[#E6ECE7] bg-white p-5 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)]">
          <div className="space-y-4">
            <SafeImage
              src={hamlet.coverImageUrl || "/images/hero-profil.jpg"}
              alt={`Cover ${hamlet.name}`}
              className="aspect-[4/3] w-full rounded-xl object-cover"
              fallbackLabel={hamlet.name}
            />
            {hamlet.isDemoData && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                Data dusun ini masih simulasi. Verifikasi informasi sebelum dipublikasikan sebagai data resmi.
              </p>
            )}
            <Button type="button" onClick={openProfileEditor}>
              <Pencil className="h-4 w-4" /> Edit Profil
            </Button>
          </div>
          <div className="space-y-5">
            <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {PROFILE_FIELDS
                .filter((field) =>
                  field.type !== "checkbox" &&
                  field.key !== "coverImageUrl" &&
                  field.key !== "description"
                )
                .map((field) => (
                  <div key={field.key}>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">{field.label}</p>
                    <p className="mt-1 whitespace-pre-line text-sm text-[#1B2921]">
                      {String(profileForm[field.key] || "Belum diisi")}
                    </p>
                  </div>
                ))}
            </div>
            <div className="border-t border-[#E6ECE7] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Deskripsi</p>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#46564C]">
                {String(profileForm.description || "Belum diisi")}
              </p>
            </div>
          </div>
        </section>
      ) : (
        <div className="space-y-4">
          {activeResource && (
            <FormModal
              open={showContentForm}
              title={`${editingContentId ? "Edit" : "Tambah"} ${TABS.find((tab) => tab.key === activeResource)?.label}`}
              onClose={() => setShowContentForm(false)}
            >
            <form onSubmit={saveContent} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {activeFields.map((field) => (
                  <div key={field.key} className={`space-y-1.5 ${field.type === "textarea" ? "sm:col-span-2" : ""}`}>
                    {field.type === "checkbox" ? (
                      <label className="flex items-center gap-2 pt-2 text-sm text-[#58665D]">
                        <input type="checkbox" checked={Boolean(contentForm[field.key])} onChange={(event) => setContentField(field.key, event.target.checked)} />
                        {field.label}
                      </label>
                    ) : field.key === "imageUrl" ? (
                      <ImageUploadField label={field.label} value={String(contentForm[field.key] ?? "")} onChange={(value) => setContentField(field.key, value)} />
                    ) : (
                      <>
                        <Label htmlFor={`content-${field.key}`}>{field.label}</Label>
                        {field.type === "textarea" ? (
                          <Textarea id={`content-${field.key}`} required={field.required} rows={4} value={String(contentForm[field.key] ?? "")} onChange={(event) => setContentField(field.key, event.target.value)} />
                        ) : (
                          <Input id={`content-${field.key}`} type={field.type || "text"} min={field.type === "number" ? "0" : undefined} required={field.required} value={String(contentForm[field.key] ?? "")} onChange={(event) => setContentField(field.key, event.target.value)} />
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Simpan</Button>
                <Button type="button" variant="outline" onClick={() => setShowContentForm(false)}>Batal</Button>
              </div>
            </form>
            </FormModal>
          )}

          {activeItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C9D8CE] bg-white p-10 text-center text-sm text-[#7B887F]">Belum ada data pada bagian ini.</div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#E6ECE7] bg-white">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead className="bg-[#F8FAF7] text-left text-xs uppercase tracking-wide text-[#68766D]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Judul</th>
                    <th className="px-4 py-3 font-semibold">Ringkasan</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6ECE7]">
                  {activeItems.map((item) => {
                    const title = String(item.title || item.label || item.key || "Tanpa judul");
                    const published = typeof item.isPublished === "boolean" ? item.isPublished : null;
                    const summary = String(
                      item.summary ||
                      item.caption ||
                      item.excerpt ||
                      item.description ||
                      (activeResource === "statistics" ? `${item.value ?? 0} ${item.unit || ""}` : "")
                    );
                    const imageUrl = typeof item.imageUrl === "string" ? item.imageUrl : "";
                    return (
                      <tr key={item.id} className="hover:bg-[#FCFDFC]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {imageUrl && (
                              <SafeImage
                                src={imageUrl}
                                alt={title}
                                className="h-12 w-16 shrink-0 rounded-lg object-cover"
                              />
                            )}
                            <span className="font-semibold text-[#1B2921]">{title}</span>
                          </div>
                        </td>
                        <td className="max-w-md px-4 py-3 text-[#68766D]">
                          <p className="line-clamp-2">{summary || "—"}</p>
                        </td>
                        <td className="px-4 py-3">
                          {published === null ? (
                            <span className="text-xs text-[#87938B]">—</span>
                          ) : (
                            <Badge variant={published ? "success" : "secondary"}>
                              {published ? "Publik" : "Draft"}
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={() => openEditContent(activeTab, item)}>
                              <Pencil className="h-3.5 w-3.5" /> Edit
                            </Button>
                            <Button type="button" variant="destructive" size="sm" onClick={() => deleteContent(activeTab, item)}>
                              <Trash2 className="h-3.5 w-3.5" /> Hapus
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      <FormModal open={showProfileForm} title="Edit Profil & Pengaturan Dusun" onClose={() => setShowProfileForm(false)}>
        <form onSubmit={saveProfile} className="space-y-5 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {PROFILE_FIELDS.map((field) => (
              <div key={field.key} className={`space-y-1.5 ${field.type === "textarea" ? "sm:col-span-2" : ""}`}>
                {field.type === "checkbox" ? (
                  <label className="flex items-center gap-2 pt-2 text-sm text-[#58665D]">
                    <input type="checkbox" checked={Boolean(profileForm[field.key])} onChange={(event) => setProfileField(field.key, event.target.checked)} />
                    {field.label}
                  </label>
                ) : field.key === "coverImageUrl" ? (
                  <ImageUploadField label={field.label} value={String(profileForm[field.key] ?? "")} onChange={(value) => setProfileField(field.key, value)} />
                ) : (
                  <>
                    <Label htmlFor={`profile-${field.key}`}>{field.label}</Label>
                    {field.type === "textarea" ? (
                      <Textarea id={`profile-${field.key}`} required={field.required} minLength={10} rows={5} value={String(profileForm[field.key] ?? "")} onChange={(event) => setProfileField(field.key, event.target.value)} />
                    ) : (
                      <Input id={`profile-${field.key}`} type={field.type || "text"} min={field.key === "latitude" ? "-90" : field.key === "longitude" ? "-180" : field.type === "number" ? "0" : undefined} max={field.key === "latitude" ? "90" : field.key === "longitude" ? "180" : undefined} step={field.key === "latitude" || field.key === "longitude" || field.key === "areaHectares" ? "any" : undefined} required={field.required} value={String(profileForm[field.key] ?? "")} onChange={(event) => setProfileField(field.key, event.target.value)} />
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
          {hamlet.isDemoData && <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Data dusun ini ditandai sebagai data demo. Verifikasi sebelum dipublikasikan.</p>}
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Simpan Profil</Button>
            <Button type="button" variant="outline" onClick={() => setShowProfileForm(false)}>Batal</Button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
