"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  Layers,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { VillageMapClient } from "@/components/map/village-map-client";
import { EmptyState } from "@/components/ui/empty-state";
import { getCategoryMeta } from "@/components/map/map-icons";
import { Pagination, usePagination } from "@/components/ui/pagination";
import type {
  MapBoundaryItem,
  MapLocationItem,
} from "@/components/map/village-map";

const CATEGORY_OPTIONS = [
  { code: "KANTOR_DESA", label: "Kantor Desa" },
  { code: "BALAI_DESA", label: "Balai Desa" },
  { code: "SEKOLAH", label: "Sekolah" },
  { code: "PUSKESMAS_POSYANDU", label: "Puskesmas / Posyandu" },
  { code: "MASJID_IBADAH", label: "Masjid / Tempat Ibadah" },
  { code: "UMKM", label: "UMKM" },
  { code: "WISATA", label: "Wisata" },
  { code: "LAPANGAN", label: "Lapangan" },
  { code: "FASILITAS_UMUM", label: "Fasilitas Umum" },
  { code: "LOKASI_PENTING", label: "Tempat Penting Lainnya" },
];

const EMPTY_LOC = {
  name: "",
  category: "FASILITAS_UMUM",
  address: "",
  description: "",
  photoUrl: "",
  operatingHours: "",
  latitude: -6.914744,
  longitude: 107.717613,
  isActive: true,
};

export default function AdminPetaPage() {
  const [tab, setTab] = useState<"locations" | "boundaries">("locations");
  const [locations, setLocations] = useState<MapLocationItem[]>([]);
  const [boundaries, setBoundaries] = useState<MapBoundaryItem[]>([]);
  const locationsPagination = usePagination(locations);
  const boundariesPagination = usePagination(boundaries);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Location form
  const [showLocForm, setShowLocForm] = useState(false);
  const [editingLocId, setEditingLocId] = useState<string | null>(null);
  const [locForm, setLocForm] = useState(EMPTY_LOC);
  const [locStep, setLocStep] = useState(1);

  // Boundary form
  const [showBoundForm, setShowBoundForm] = useState(false);
  const [boundStep, setBoundStep] = useState(1);
  const [boundForm, setBoundForm] = useState({
    name: "",
    type: "DESA" as "DESA" | "DUSUN" | "JALAN" | "SUNGAI" | "LAINNYA",
    geojsonText: "",
    strokeColor: "#176B45",
    fillColor: "#20A36A",
    fillOpacity: 0.16,
    isOfficial: false,
    isActive: true,
  });

  async function loadData() {
    const [locRes, boundRes] = await Promise.all([
      fetch("/api/admin/locations").then((r) => r.json()),
      fetch("/api/admin/boundaries").then((r) => r.json()),
    ]);
    setLocations(locRes.locations || []);
    setBoundaries(boundRes.boundaries || []);
  }

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/locations").then((r) => r.json()),
      fetch("/api/admin/boundaries").then((r) => r.json()),
    ])
      .then(([locData, boundData]) => {
        setLocations(locData.locations || []);
        setBoundaries(boundData.boundaries || []);
      })
      .finally(() => setLoading(false));
  }, []);

  function openCreateLocation() {
    setEditingLocId(null);
    setLocStep(1);
    setLocForm(EMPTY_LOC);
    setShowLocForm(true);
  }

  function openEditLocation(loc: MapLocationItem) {
    setEditingLocId(loc.id);
    setLocStep(1);
    setLocForm({
      name: loc.name,
      category: loc.category,
      address: loc.address || "",
      description: loc.description || "",
      photoUrl: loc.photoUrl || "",
      operatingHours: loc.operatingHours || "",
      latitude: loc.latitude,
      longitude: loc.longitude,
      isActive: loc.isActive ?? true,
    });
    setShowLocForm(true);
  }

  async function handleSaveLocation(e: React.FormEvent) {
    e.preventDefault();
    if (locStep === 1) {
      if (locForm.name.trim().length < 2) {
        toast.error("Nama lokasi minimal 2 karakter.");
        return;
      }
      setLocStep(2);
      return;
    }
    setSaving(true);
    try {
      const url = editingLocId
        ? `/api/admin/locations/${editingLocId}`
        : "/api/admin/locations";
      const res = await fetch(url, {
        method: editingLocId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(locForm),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal menyimpan lokasi");
        return;
      }
      toast.success(
        editingLocId
          ? "Titik lokasi berhasil diperbarui"
          : "Titik lokasi berhasil ditambahkan"
      );
      setShowLocForm(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function toggleLocationActive(loc: MapLocationItem) {
    const res = await fetch(`/api/admin/locations/${loc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !(loc.isActive ?? true) }),
    });
    if (res.ok) {
      toast.success(
        loc.isActive ? "Marker dinonaktifkan" : "Marker diaktifkan"
      );
      await loadData();
    }
  }

  async function handleDeleteLocation(id: string) {
    if (!confirm("Hapus titik lokasi ini dari peta?")) return;
    const res = await fetch(`/api/admin/locations/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Lokasi dihapus");
      await loadData();
    }
  }

  function handleGeoJsonFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBoundForm((prev) => ({
          ...prev,
          name: prev.name || file.name.replace(/\.(geo)?json$/i, ""),
          geojsonText: reader.result as string,
        }));
        toast.success("File GeoJSON berhasil dibaca");
      }
    };
    reader.readAsText(file);
  }

  async function handleSaveBoundary(e: React.FormEvent) {
    e.preventDefault();
    if (boundStep === 1) {
      if (boundForm.name.trim().length < 2) {
        toast.error("Nama layer minimal 2 karakter.");
        return;
      }
      setBoundStep(2);
      return;
    }
    let parsedGeo: Record<string, unknown>;
    try {
      parsedGeo = JSON.parse(boundForm.geojsonText);
    } catch {
      toast.error("Format JSON pada GeoJSON tidak valid");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/boundaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: boundForm.name,
          type: boundForm.type,
          geojson: parsedGeo,
          strokeColor: boundForm.strokeColor,
          fillColor: boundForm.fillColor,
          fillOpacity: boundForm.fillOpacity,
          isOfficial: boundForm.isOfficial,
          isActive: boundForm.isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal menyimpan GeoJSON");
        return;
      }
      toast.success("Layer GeoJSON batas wilayah berhasil diunggah");
      setShowBoundForm(false);
      setBoundForm({
        name: "",
        type: "DESA",
        geojsonText: "",
        strokeColor: "#176B45",
        fillColor: "#20A36A",
        fillOpacity: 0.16,
        isOfficial: false,
        isActive: true,
      });
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBoundary(id: string) {
    if (!confirm("Hapus layer GeoJSON ini?")) return;
    const res = await fetch(`/api/admin/boundaries/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Layer batas wilayah dihapus");
      await loadData();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">
            Manajemen Peta Interaktif Desa
          </h1>
          <p className="text-sm text-[#7B887F]">
            Kelola titik lokasi fasilitas, UMKM, serta unggah GeoJSON batas
            wilayah resmi desa.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("locations")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === "locations"
                ? "bg-[#176B45] text-white"
                : "bg-white border border-[#E6ECE7] text-[#1B2921]"
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            Titik Lokasi ({locations.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("boundaries")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === "boundaries"
                ? "bg-[#176B45] text-white"
                : "bg-white border border-[#E6ECE7] text-[#1B2921]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Batas Wilayah GeoJSON ({boundaries.length})
          </button>
        </div>
      </div>

      {/* Preview Peta (termasuk preview GeoJSON sebelum disimpan) */}
      {!showLocForm && (
        <VillageMapClient
          locations={locations.filter((l) => l.isActive !== false)}
          boundaries={(() => {
            if (showBoundForm && boundForm.geojsonText.trim()) {
              try {
                const parsed = JSON.parse(boundForm.geojsonText);
                return [
                  ...boundaries,
                  {
                    id: "preview-boundary",
                    name: boundForm.name || "Pratinjau GeoJSON",
                    type: boundForm.type,
                    geojson: parsed,
                    strokeColor: boundForm.strokeColor,
                    fillColor: boundForm.fillColor,
                    fillOpacity: boundForm.fillOpacity,
                    isOfficial: boundForm.isOfficial,
                  },
                ];
              } catch {
                return boundaries;
              }
            }
            return boundaries;
          })()}
          height="380px"
        />
      )}

      {tab === "locations" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={openCreateLocation}>
              <Plus className="h-4 w-4" />
              Tambah Titik Lokasi
            </Button>
          </div>

          {showLocForm && (
            <form
              onSubmit={handleSaveLocation}
              className="rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#E6ECE7] pb-3">
                <h2 className="font-bold text-[#1B2921]">
                  {editingLocId
                    ? "Edit Titik Lokasi"
                    : "Tambah Titik Lokasi Baru (Klik peta untuk pilih koordinat)"}
                  {" "}· Langkah {locStep} dari 2
                </h2>
                <button
                  type="button"
                  onClick={() => setShowLocForm(false)}
                  className="text-[#7B887F] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {locStep === 1 && (
              <>
              <VillageMapClient
                locations={[]}
                center={[locForm.latitude, locForm.longitude]}
                height="260px"
                selectable
                selectedCoords={[locForm.latitude, locForm.longitude]}
                onSelectCoords={(lat, lng) =>
                  setLocForm((prev) => ({
                    ...prev,
                    latitude: lat,
                    longitude: lng,
                  }))
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Nama Lokasi</Label>
                  <Input
                    required
                    value={locForm.name}
                    onChange={(e) =>
                      setLocForm({ ...locForm, name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Kategori</Label>
                  <select
                    value={locForm.category}
                    onChange={(e) =>
                      setLocForm({ ...locForm, category: e.target.value })
                    }
                    className="flex h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3.5 text-sm"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              </>
              )}

              {locStep === 2 && (
              <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>Alamat</Label>
                  <Input
                    value={locForm.address}
                    onChange={(e) =>
                      setLocForm({ ...locForm, address: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Jam Operasional (Opsional)</Label>
                  <Input
                    placeholder="Senin - Jumat, 08.00 - 15.00"
                    value={locForm.operatingHours}
                    onChange={(e) =>
                      setLocForm({ ...locForm, operatingHours: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label>Latitude</Label>
                    <Input
                      type="number"
                      step="any"
                      required
                      value={locForm.latitude}
                      onChange={(e) =>
                        setLocForm({
                          ...locForm,
                          latitude: parseFloat(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Longitude</Label>
                    <Input
                      type="number"
                      step="any"
                      required
                      value={locForm.longitude}
                      onChange={(e) =>
                        setLocForm({
                          ...locForm,
                          longitude: parseFloat(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <ImageUploadField
                label="Foto Lokasi (Opsional)"
                value={locForm.photoUrl}
                onChange={(url) => setLocForm({ ...locForm, photoUrl: url })}
              />

              <div className="space-y-1.5">
                <Label>Deskripsi</Label>
                <Textarea
                  rows={2}
                  value={locForm.description}
                  onChange={(e) =>
                    setLocForm({ ...locForm, description: e.target.value })
                  }
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={locForm.isActive}
                  onChange={(e) =>
                    setLocForm({ ...locForm, isActive: e.target.checked })
                  }
                />
                Aktifkan marker di peta publik
              </label>
              </>
              )}

              <div className="flex justify-end gap-2">
                {locStep === 2 && (
                  <Button type="button" variant="outline" onClick={() => setLocStep(1)}>
                    Sebelumnya
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowLocForm(false)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {locStep === 1 ? "Berikutnya" : "Simpan Lokasi"}
                </Button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {loading ? (
              <p className="text-sm text-[#7B887F]">Memuat titik lokasi...</p>
            ) : locations.length === 0 ? (
              <EmptyState title="Belum ada titik lokasi" description="Tambahkan lokasi untuk menampilkan marker di peta." className="md:col-span-2" />
            ) : (
              locationsPagination.pageItems.map((loc) => {
                const meta = getCategoryMeta(loc.category);
                const active = loc.isActive !== false;
                return (
                  <div
                    key={loc.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border bg-white p-4 ${
                      active ? "border-[#E6ECE7]" : "border-amber-200 opacity-70"
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge
                          style={{
                            backgroundColor: `${meta.color}15`,
                            color: meta.color,
                          }}
                        >
                          {meta.label}
                        </Badge>
                        {!active && (
                          <Badge variant="warning">Nonaktif</Badge>
                        )}
                      </div>
                      <p className="font-semibold text-sm text-[#1B2921] truncate">
                        {loc.name}
                      </p>
                      <p className="text-xs text-[#7B887F] truncate">
                        {loc.latitude.toFixed(5)}, {loc.longitude.toFixed(5)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleLocationActive(loc)}
                        title={active ? "Nonaktifkan" : "Aktifkan"}
                      >
                        {active ? (
                          <Eye className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditLocation(loc)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteLocation(loc.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
            <div className="md:col-span-2">
              <Pagination
                page={locationsPagination.page}
                pageCount={locationsPagination.pageCount}
                totalItems={locations.length}
                onPageChange={locationsPagination.setPage}
              />
            </div>
          </div>
        </div>
      )}

      {tab === "boundaries" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => { setBoundStep(1); setShowBoundForm(!showBoundForm); }}>
              <Upload className="h-4 w-4" />
              Unggah GeoJSON Batas Wilayah
            </Button>
          </div>

          {showBoundForm && (
            <form
              onSubmit={handleSaveBoundary}
              className="rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#E6ECE7] pb-3">
                <h2 className="font-bold text-[#1B2921]">
                  Unggah Layer GeoJSON Resmi Desa · Langkah {boundStep} dari 2
                </h2>
                <button
                  type="button"
                  onClick={() => setShowBoundForm(false)}
                  className="text-[#7B887F] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {boundStep === 1 && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Nama Wilayah / Layer</Label>
                  <Input
                    required
                    placeholder="Contoh: Batas Resmi Desa Mulyo Agung"
                    value={boundForm.name}
                    onChange={(e) =>
                      setBoundForm({ ...boundForm, name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tipe Layer</Label>
                  <select
                    value={boundForm.type}
                    onChange={(e) =>
                      setBoundForm({
                        ...boundForm,
                        type: e.target.value as
                          | "DESA"
                          | "DUSUN"
                          | "JALAN"
                          | "SUNGAI"
                          | "LAINNYA",
                      })
                    }
                    className="flex h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3.5 text-sm"
                  >
                    <option value="DESA">Batas Desa (Polygon)</option>
                    <option value="DUSUN">Batas Dusun (Polygon)</option>
                    <option value="JALAN">Jalan Utama / Lingkungan</option>
                    <option value="SUNGAI">Sungai / Irigasi</option>
                    <option value="LAINNYA">Area Geografis Lainnya</option>
                  </select>
                </div>
              </div>}

              {boundStep === 2 && (
              <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>Warna Garis Batas</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={boundForm.strokeColor}
                      onChange={(e) =>
                        setBoundForm({
                          ...boundForm,
                          strokeColor: e.target.value,
                        })
                      }
                      className="h-10 w-12 rounded-lg border border-[#E6ECE7] cursor-pointer"
                    />
                    <Input
                      value={boundForm.strokeColor}
                      onChange={(e) =>
                        setBoundForm({
                          ...boundForm,
                          strokeColor: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Warna Area Dalam</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={boundForm.fillColor}
                      onChange={(e) =>
                        setBoundForm({
                          ...boundForm,
                          fillColor: e.target.value,
                        })
                      }
                      className="h-10 w-12 rounded-lg border border-[#E6ECE7] cursor-pointer"
                    />
                    <Input
                      value={boundForm.fillColor}
                      onChange={(e) =>
                        setBoundForm({
                          ...boundForm,
                          fillColor: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>File .geojson / .json</Label>
                  <input
                    type="file"
                    accept=".geojson,.json,application/geo+json,application/json"
                    onChange={handleGeoJsonFile}
                    className="block w-full text-xs text-[#7B887F] file:mr-3 file:rounded-xl file:border-0 file:bg-[#EAF5EF] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#176B45] cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Data GeoJSON (JSON)</Label>
                <Textarea
                  required
                  rows={5}
                  placeholder='{"type": "FeatureCollection", "features": [...]}'
                  value={boundForm.geojsonText}
                  onChange={(e) =>
                    setBoundForm({ ...boundForm, geojsonText: e.target.value })
                  }
                  className="font-mono text-xs"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={boundForm.isOfficial}
                  onChange={(e) =>
                    setBoundForm({ ...boundForm, isOfficial: e.target.checked })
                  }
                />
                Data resmi dari Pemerintah Desa / BIG / BPN
              </label>
              </>
              )}

              <div className="flex justify-end gap-2">
                {boundStep === 2 && (
                  <Button type="button" variant="outline" onClick={() => setBoundStep(1)}>
                    Sebelumnya
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowBoundForm(false)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {boundStep === 1 ? "Berikutnya" : "Simpan Layer GeoJSON"}
                </Button>
              </div>
            </form>
          )}

          {boundaries.length === 0 ? (
            <div className="rounded-2xl border border-[#E6ECE7] bg-white p-8 text-center text-sm text-[#7B887F]">
              Belum ada layer GeoJSON batas wilayah yang diunggah.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {boundariesPagination.pageItems.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6ECE7] bg-white p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ backgroundColor: b.strokeColor }}
                      />
                      <Badge variant="secondary">{b.type}</Badge>
                      {b.isOfficial && <Badge variant="success">Resmi</Badge>}
                    </div>
                    <p className="font-semibold text-sm text-[#1B2921]">
                      {b.name}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteBoundary(b.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
              <div className="md:col-span-2">
                <Pagination
                  page={boundariesPagination.page}
                  pageCount={boundariesPagination.pageCount}
                  totalItems={boundaries.length}
                  onPageChange={boundariesPagination.setPage}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
