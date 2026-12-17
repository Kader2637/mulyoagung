"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  ExternalLink,
  Loader2,
  MapPin,
  Package,
  Save,
  Store,
  Tag,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { PortalBarChart } from "@/components/portal/portal-bar-chart";
import type { SessionPayload } from "@/lib/auth";

type Business = {
  slug: string;
  name: string;
  ownerName: string;
  description: string;
  products: string | null;
  priceRange: string | null;
  location: string;
  whatsapp: string;
  isActive: boolean;
  category: { name: string };
  _count: { catalogItems: number };
  catalogItems: Array<{ id: string; isAvailable: boolean }>;
};

function useBusinessProfile() {
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/account/umkm")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          const message = data.error || "Gagal memuat profil UMKM";
          setError(message);
          throw new Error(message);
        }
        setBusiness(data.business);
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error ? error.message : "Gagal memuat profil UMKM";
        setError(message);
        toast.error(message);
      })
      .finally(() => setLoading(false));
  }, []);

  return { business, setBusiness, loading, error };
}

function NoBusinessState() {
  return (
    <div className="rounded-2xl border border-dashed border-[#D5E0D7] bg-white p-8 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF5EF] text-[#176B45]">
        <Store className="h-6 w-6" />
      </span>
      <h2 className="mt-4 font-bold text-[#1B2921]">
        Profil usaha belum ditautkan
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#7B887F]">
        Super Admin perlu menautkan akun ini ke data UMKM terlebih dahulu.
        Setelah tertaut, profil dan produk dapat dikelola dari menu ini.
      </p>
    </div>
  );
}

export function UmkmDashboard({
  session,
}: {
  session: SessionPayload;
}) {
  const { business, loading, error } = useBusinessProfile();

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-5 rounded-3xl bg-gradient-to-br from-[#0B1E14] via-[#11462E] to-[#176B45] p-6 text-white shadow-sm sm:flex-row sm:items-end sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-200">
            Dashboard UMKM
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Halo, {session.name}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
            Pantau etalase usaha dan perbarui informasi produk Anda.
          </p>
        </div>
        {business && (
          <div className="flex flex-wrap gap-2">
            <Button
              asChild
              className="rounded-xl bg-white text-[#8A5A24] hover:bg-amber-50"
            >
              <Link href={`/umkm/${business.slug}`}>
                <ExternalLink className="h-4 w-4" />
                Lihat etalase
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/15 hover:text-white"
            >
              <Link href="/umkm-panel/produk">
                <Package className="h-4 w-4" />
                Kelola produk
              </Link>
            </Button>
          </div>
        )}
      </section>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E6ECE7] bg-white p-10 text-sm text-[#7B887F]">
          <Loader2 className="h-4 w-4 animate-spin" />
          Memuat data usaha…
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          {error}
        </div>
      ) : !business ? (
        <NoBusinessState />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Status etalase",
                value: business.isActive ? "Aktif" : "Tidak tampil",
                icon: Store,
              },
              {
                label: "Kategori usaha",
                value: business.category.name,
                icon: Tag,
              },
              {
                label: "Jumlah produk",
                value: String(business._count.catalogItems),
                icon: Package,
              },
              {
                label: "Kisaran harga",
                value: business.priceRange || "Belum diisi",
                icon: Wallet,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#E6ECE7] bg-white p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-[#7B887F]">
                      {item.label}
                    </p>
                    <Icon className="h-4 w-4 text-[#176B45]" />
                  </div>
                  <p className="mt-3 truncate text-lg font-bold text-[#1B2921]">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="grid gap-5 lg:grid-cols-[minmax(0,1.12fr)_minmax(18rem,0.88fr)]">
            <PortalBarChart
              title="Ketersediaan produk"
              description="Jumlah produk yang dapat dipesan dan yang sedang tidak tersedia."
              items={[
                {
                  label: "Tersedia",
                  value: business.catalogItems.filter((item) => item.isAvailable).length,
                  color: "bg-emerald-600",
                },
                {
                  label: "Tidak tersedia",
                  value: business.catalogItems.filter((item) => !item.isAvailable).length,
                  color: "bg-amber-500",
                },
              ]}
            />

            <section className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white">
              <div className="border-b border-[#EDF1EE] px-5 py-4 sm:px-6">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8A5A24]">
                  Profil etalase
                </p>
                <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
                  <h2 className="min-w-0 break-words text-lg font-bold text-[#1B2921]">
                    {business.name}
                  </h2>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      business.isActive
                        ? "bg-[#EAF5EF] text-[#176B45]"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {business.isActive ? "Aktif" : "Tidak tampil"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#7B887F]">
                  {business.ownerName} <span className="mx-1">·</span>{" "}
                  {business.category.name}
                </p>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="line-clamp-3 text-sm leading-6 text-[#58665D]">
                  {business.description}
                </p>
                <div className="mt-5 grid gap-3 border-t border-[#EDF1EE] pt-4 sm:grid-cols-2">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#176B45]" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[#8A9890]">
                        Lokasi usaha
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#58665D]">
                        {business.location}
                      </p>
                    </div>
                  </div>
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Store className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5A24]" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[#8A9890]">
                        Produk unggulan
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#58665D]">
                        {business.products || "Belum dicantumkan"}
                      </p>
                    </div>
                  </div>
                </div>
                <Button
                  asChild
                  variant="outline"
                  className="mt-5 w-full rounded-xl border-[#DCE7DE] text-[#34463A] hover:bg-[#F3F8F4]"
                >
                  <Link href="/umkm-panel/profil">
                    Kelola profil usaha
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </section>
          </section>
        </>
      )}
    </div>
  );
}

export function UmkmProfileEditor() {
  const { business, setBusiness, loading, error } = useBusinessProfile();
  const [saving, setSaving] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!business) return;
    setSaving(true);
    try {
      const response = await fetch("/api/account/umkm", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(business),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal menyimpan profil usaha");
      }
      setBusiness((current) =>
        current ? { ...current, ...data.business } : null
      );
      toast.success("Profil usaha berhasil disimpan");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal menyimpan profil usaha"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E6ECE7] bg-white p-10 text-sm text-[#7B887F]">
        <Loader2 className="h-4 w-4 animate-spin" />
        Memuat profil usaha…
      </div>
    );
  }
  if (error) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        {error}
      </div>
    );
  }
  if (!business) return <NoBusinessState />;

  return (
    <form
      onSubmit={save}
      className="space-y-5 rounded-2xl border border-[#E6ECE7] bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EDF1EE] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#176B45]">
            Kelola usaha
          </p>
          <h1 className="mt-1 text-xl font-bold text-[#1B2921]">
            {business.name}
          </h1>
          <p className="mt-1 text-sm text-[#7B887F]">
            Perbarui informasi yang ditampilkan pada direktori UMKM.
          </p>
        </div>
        <span className="rounded-full bg-[#EAF5EF] px-3 py-1.5 text-xs font-semibold text-[#176B45]">
          {business.isActive ? "Tampil di direktori publik" : "Tidak tampil"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="ownerName">Nama pemilik</Label>
          <Input
            id="ownerName"
            value={business.ownerName}
            onChange={(event) =>
              setBusiness({ ...business, ownerName: event.target.value })
            }
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="location">Alamat usaha</Label>
          <Input
            id="location"
            value={business.location}
            onChange={(event) =>
              setBusiness({ ...business, location: event.target.value })
            }
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="products">Produk unggulan (ringkasan)</Label>
          <Input
            id="products"
            value={business.products || ""}
            onChange={(event) =>
              setBusiness({ ...business, products: event.target.value })
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="priceRange">Kisaran harga</Label>
          <Input
            id="priceRange"
            value={business.priceRange || ""}
            onChange={(event) =>
              setBusiness({ ...business, priceRange: event.target.value })
            }
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="whatsapp">WhatsApp</Label>
          <Input
            id="whatsapp"
            type="tel"
            value={business.whatsapp}
            onChange={(event) =>
              setBusiness({ ...business, whatsapp: event.target.value })
            }
            required
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="description">Deskripsi usaha</Label>
        <Textarea
          id="description"
          rows={5}
          value={business.description}
          onChange={(event) =>
            setBusiness({ ...business, description: event.target.value })
          }
          required
        />
      </div>
      <Button type="submit" disabled={saving}>
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        Simpan profil usaha
      </Button>
    </form>
  );
}
