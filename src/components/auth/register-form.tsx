"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Fingerprint,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  Store,
  UserRound,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

type AccountType = "MASYARAKAT" | "UMKM";

interface UmkmCategoryOption {
  id: string;
  name: string;
}

const fieldClass =
  "h-11 rounded-xl border-[#DCE7DE] bg-[#FBFCFB] focus-visible:border-[#176B45] focus-visible:ring-[#176B45]/15";

export function RegisterForm({
  redirectTo,
  categories,
}: {
  redirectTo?: string;
  categories: UmkmCategoryOption[];
}) {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [accountType, setAccountType] = useState<AccountType>("MASYARAKAT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [nik, setNik] = useState("");
  const [address, setAddress] = useState("");
  const [rt, setRt] = useState("");
  const [rw, setRw] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessCategoryId, setBusinessCategoryId] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessProducts, setBusinessProducts] = useState("");
  const [businessLocation, setBusinessLocation] = useState("");
  const [businessWhatsapp, setBusinessWhatsapp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const loginHref = redirectTo
    ? `/masuk?next=${encodeURIComponent(redirectTo)}`
    : "/masuk";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (accountType === "UMKM" && categories.length === 0) {
      toast.error("Pendaftaran UMKM belum tersedia karena kategori usaha belum disiapkan.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountType,
          name,
          email,
          phone,
          nik,
          address,
          rt,
          rw,
          ...(accountType === "UMKM"
            ? {
                businessName,
                businessCategoryId,
                businessDescription,
                businessProducts,
                businessLocation,
                businessWhatsapp,
              }
            : {}),
          password,
          confirmPassword,
        }),
      });
      const data: {
        error?: string;
        user?: { name: string };
        requiresApproval?: boolean;
      } = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Pendaftaran gagal");
        return;
      }

      if (!data.requiresApproval) {
        toast.error("Status pendaftaran belum dapat dipastikan. Hubungi Admin Desa.");
        return;
      }
      setSubmitted(true);
      toast.success("Permohonan pendaftaran berhasil dikirim.");
    } catch {
      toast.error("Tidak dapat menghubungi server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="border-l-4 border-[#176B45] py-2 pl-5 text-left sm:pl-7">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E3F3E9] text-[#176B45]">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#176B45]">
          Permohonan terkirim
        </p>
        <h3 className="mt-2 text-xl font-bold tracking-tight text-[#1B2921]">
          Menunggu verifikasi Admin Desa
        </h3>
        <p className="mt-3 text-sm leading-6 text-[#68766D]">
          Akun {accountType === "UMKM" ? "UMKM" : "warga"} Anda belum aktif.
          Setelah data disetujui, silakan masuk menggunakan email dan kata sandi
          yang didaftarkan.
        </p>
        <Link
          href={loginHref}
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#176B45] hover:underline"
        >
            Buka halaman masuk
            <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <fieldset className="space-y-2.5">
        <legend className="text-sm font-semibold text-[#34463A]">
          Saya mendaftar sebagai
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {[
            {
              value: "MASYARAKAT" as const,
              title: "Warga",
              text: "Akses layanan desa",
              Icon: UsersRound,
            },
            {
              value: "UMKM" as const,
              title: "Pelaku UMKM",
              text: "Kelola etalase usaha",
              Icon: Store,
            },
          ].map(({ value, title, text, Icon }) => {
            const selected = accountType === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => setAccountType(value)}
                className={`flex min-w-0 items-center gap-2.5 rounded-2xl border p-3 text-left transition-colors sm:gap-3 sm:p-3.5 ${
                  selected
                    ? "border-[#176B45]/50 bg-[#EFF8F2] ring-2 ring-[#176B45]/10"
                    : "border-[#E2EAE3] bg-white hover:border-[#B9CDBE]"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    selected
                      ? "bg-[#176B45] text-white"
                      : "bg-[#F1F5F1] text-[#65756A]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-[#263B2E] sm:text-sm">
                    {title}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-[#7B887F] sm:text-xs">
                    {text}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="register-name" className="font-semibold text-[#34463A]">
            Nama lengkap sesuai KTP
          </Label>
          <div className="relative">
            <UserRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9890]" />
            <Input
              id="register-name"
              name="name"
              autoComplete="name"
              required
              minLength={3}
              maxLength={100}
              placeholder="Nama lengkap"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={`${fieldClass} pl-10`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-email" className="font-semibold text-[#34463A]">
            Email aktif
          </Label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9890]" />
            <Input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="nama@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={`${fieldClass} pl-10`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-phone" className="font-semibold text-[#34463A]">
            Nomor HP aktif
          </Label>
          <div className="relative">
            <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9890]" />
            <Input
              id="register-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              required
              minLength={9}
              maxLength={20}
              placeholder="08xxxxxxxxxx"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className={`${fieldClass} pl-10`}
            />
          </div>
        </div>
      </div>

      <section className="space-y-3 border-t border-[#E6ECE7] pt-5">
        <div className="flex items-center gap-2">
          <Fingerprint className="h-4 w-4 text-[#176B45]" />
          <h3 className="text-sm font-bold text-[#263B2E]">
            Verifikasi domisili
          </h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_6rem_6rem]">
          <div className="space-y-1.5 sm:col-span-3">
            <Label htmlFor="register-nik">NIK (16 digit)</Label>
            <Input
              id="register-nik"
              name="nik"
              inputMode="numeric"
              autoComplete="off"
              required
              minLength={16}
              maxLength={16}
              pattern="[0-9]{16}"
              placeholder="Masukkan NIK sesuai KTP"
              value={nik}
              onChange={(event) =>
                setNik(event.target.value.replace(/\D/g, "").slice(0, 16))
              }
              className={fieldClass}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="register-rt">RT</Label>
            <Input
              id="register-rt"
              name="rt"
              inputMode="numeric"
              required
              maxLength={3}
              pattern="[0-9]{1,3}"
              placeholder="001"
              value={rt}
              onChange={(event) =>
                setRt(event.target.value.replace(/\D/g, "").slice(0, 3))
              }
              className={fieldClass}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="register-rw">RW</Label>
            <Input
              id="register-rw"
              name="rw"
              inputMode="numeric"
              required
              maxLength={3}
              pattern="[0-9]{1,3}"
              placeholder="004"
              value={rw}
              onChange={(event) =>
                setRw(event.target.value.replace(/\D/g, "").slice(0, 3))
              }
              className={fieldClass}
            />
          </div>
          <p className="text-xs leading-5 text-[#7B887F] sm:col-span-3">
            Data NIK hanya digunakan untuk verifikasi pendaftaran dan tidak
            ditampilkan di halaman publik.
          </p>
          <div className="space-y-1.5 sm:col-span-3">
            <Label htmlFor="register-address">Alamat domisili</Label>
            <Textarea
              id="register-address"
              name="address"
              autoComplete="street-address"
              required
              minLength={5}
              maxLength={255}
              rows={2}
              placeholder="Nama jalan, dusun, atau patokan rumah"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              className="resize-y rounded-xl border-[#DCE7DE] bg-white focus-visible:border-[#176B45] focus-visible:ring-[#176B45]/15"
            />
          </div>
        </div>
      </section>

      {accountType === "UMKM" && (
        <section className="space-y-3 border-t border-[#E8DDCE] pt-5">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#8A5A24]" />
            <h3 className="text-sm font-bold text-[#3D3021]">
              Informasi usaha
            </h3>
          </div>
          {categories.length === 0 ? (
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
              Kategori usaha belum tersedia. Hubungi Admin Desa sebelum
              mengirim pendaftaran UMKM.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="business-name">Nama usaha</Label>
                <Input
                  id="business-name"
                  required
                  maxLength={150}
                  placeholder="Contoh: Kerajinan Bambu Mulyo"
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="business-category">Kategori usaha</Label>
                <select
                  id="business-category"
                  required
                  value={businessCategoryId}
                  onChange={(event) => setBusinessCategoryId(event.target.value)}
                  className="h-11 w-full rounded-xl border border-[#DCE7DE] bg-white px-3 text-sm text-[#34463A] outline-none focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/15"
                >
                  <option value="">Pilih kategori</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="business-location">Alamat / lokasi usaha</Label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9890]" />
                  <Input
                    id="business-location"
                    required
                    maxLength={255}
                    placeholder="Dusun atau alamat usaha"
                    value={businessLocation}
                    onChange={(event) => setBusinessLocation(event.target.value)}
                    className={`${fieldClass} pl-10`}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="business-whatsapp">WhatsApp usaha</Label>
                <Input
                  id="business-whatsapp"
                  type="tel"
                  inputMode="tel"
                  required
                  minLength={9}
                  maxLength={20}
                  placeholder="08xxxxxxxxxx"
                  value={businessWhatsapp}
                  onChange={(event) => setBusinessWhatsapp(event.target.value)}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="business-description">Deskripsi usaha</Label>
                <Textarea
                  id="business-description"
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={3}
                  placeholder="Ceritakan produk atau layanan yang ditawarkan"
                  value={businessDescription}
                  onChange={(event) => setBusinessDescription(event.target.value)}
                  className="resize-y rounded-xl border-[#DCE7DE] bg-white focus-visible:border-[#176B45] focus-visible:ring-[#176B45]/15"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="business-products">
                  Produk utama <span className="font-normal text-[#8A9890]">(opsional)</span>
                </Label>
                <Input
                  id="business-products"
                  maxLength={1000}
                  placeholder="Contoh: keranjang, nampan, dekorasi"
                  value={businessProducts}
                  onChange={(event) => setBusinessProducts(event.target.value)}
                  className={fieldClass}
                />
              </div>
            </div>
          )}
        </section>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="register-password" className="font-semibold text-[#34463A]">
            Kata sandi
          </Label>
          <div className="relative">
            <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9890]" />
            <Input
              id="register-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              placeholder="Minimal 8 karakter"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${fieldClass} pl-10`}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="register-confirm-password" className="font-semibold text-[#34463A]">
            Ulangi kata sandi
          </Label>
          <div className="relative">
            <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9890]" />
            <Input
              id="register-confirm-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              placeholder="Ulangi kata sandi"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className={`${fieldClass} pl-10`}
            />
          </div>
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={loading || (accountType === "UMKM" && categories.length === 0)}
        className="h-12 w-full rounded-xl bg-[#176B45] font-semibold shadow-[0_8px_18px_-8px_rgba(23,107,69,0.7)] transition-all hover:bg-[#135838]"
      >
        {loading ? "Mengirim permohonan…" : "Kirim untuk verifikasi"}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
