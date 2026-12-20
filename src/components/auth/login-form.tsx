"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ClipboardCheck,
  Loader2,
  LockKeyhole,
  LogIn,
  Mail,
  ShieldCheck,
  Store,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

const demoAccounts = [
  {
    role: "Super Admin",
    email: "superadmin@mulyoagung.local",
    password: "SuperAdmin2026!",
    icon: ShieldCheck,
  },
  {
    role: "Masyarakat",
    email: "warga@mulyoagung.local",
    password: "WargaDesa2026!",
    icon: UsersRound,
  },
  {
    role: "Petugas Desa",
    email: "petugas@mulyoagung.local",
    password: "PetugasDesa2026!",
    icon: ClipboardCheck,
  },
  {
    role: "UMKM",
    email: "umkm@mulyoagung.local",
    password: "Umkm2026!",
    icon: Store,
  },
];

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [registrationMessage, setRegistrationMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (
          data.code === "REGISTRATION_PENDING" ||
          data.code === "REGISTRATION_REJECTED"
        ) {
          setRegistrationMessage(data.error || "Status pendaftaran belum tersedia.");
        } else {
          setRegistrationMessage("");
        }
        toast.error(data.error || "Gagal masuk");
        return;
      }
      setRegistrationMessage("");
      if (data.user.mustChangePassword) {
        toast.info("Silakan ganti kata sandi awal sebelum melanjutkan.");
        router.push("/ubah-password");
        router.refresh();
        return;
      }
      toast.success(`Selamat datang, ${data.user.name}`);
      const destinations: Record<string, string> = {
        SUPERADMIN: "/superadmin",
        PETUGAS_DESA: "/petugas",
        MASYARAKAT: "/masyarakat",
        UMKM: "/umkm-panel",
      };
      router.push(redirectTo || destinations[data.user.role] || "/");
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-semibold text-[#34463A]">
            Email akun
          </Label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9890]" />
            <Input
              id="email"
              type="email"
              autoComplete="username"
              required
              placeholder="nama@desa.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 rounded-xl border-[#DCE7DE] bg-[#FBFCFB] pl-10 text-sm placeholder:text-[#A5B0A8] focus-visible:border-[#176B45] focus-visible:ring-[#176B45]/15"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-semibold text-[#34463A]">
            Kata sandi
          </Label>
          <div className="relative">
            <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9890]" />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Masukkan kata sandi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 rounded-xl border-[#DCE7DE] bg-[#FBFCFB] pl-10 text-sm placeholder:text-[#A5B0A8] focus-visible:border-[#176B45] focus-visible:ring-[#176B45]/15"
            />
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-12 w-full rounded-xl bg-[#176B45] font-semibold shadow-[0_8px_18px_-8px_rgba(23,107,69,0.7)] transition-all hover:bg-[#135838] hover:shadow-[0_10px_22px_-8px_rgba(23,107,69,0.65)]"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Memverifikasi…
            </>
          ) : (
            <>
              Masuk
              <LogIn className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      {registrationMessage && (
        <div
          role="status"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950"
        >
          {registrationMessage}
        </div>
      )}

      {process.env.NODE_ENV !== "production" && (
      <div className="rounded-2xl border border-[#E4EBE5] bg-[#F7FAF7] p-4 sm:p-5">
        <div className="mb-3">
          <p className="text-sm font-semibold text-[#1B2921]">
            Akses demo lokal
          </p>
          <p className="mt-1 text-xs text-[#7B887F]">
            Pilih profil untuk mengisi kredensial pengujian.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {demoAccounts.map((account) => {
            const Icon = account.icon;
            return (
              <button
                key={account.email}
                type="button"
                title={`${account.role} · ${account.email}`}
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                }}
                className="group flex min-w-0 items-center gap-2.5 rounded-xl border border-[#E2EAE3] bg-white p-2.5 text-left transition-all hover:border-[#176B45]/40 hover:bg-[#F3F8F4] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B45]/30"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5EF] text-[#176B45] transition-colors group-hover:bg-white">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-[#34463A]">
                    {account.role}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-[#849188]">
                    {account.email}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      )}
    </div>
  );
}
