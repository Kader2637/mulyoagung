"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Lock, LogIn, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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
        toast.error(data.error || "Gagal masuk");
        return;
      }
      toast.success(`Selamat datang, ${data.user.name}`);
      if (
        data.user.role === "ADMIN_DESA" ||
        data.user.role === "PETUGAS_DESA"
      ) {
        router.push("/admin");
      } else {
        router.push("/");
      }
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
        <div className="space-y-1.5">
          <Label htmlFor="email">Email Perangkat Desa</Label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B887F]" />
            <Input
              id="email"
              type="email"
              required
              placeholder="admin@desaconnect.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Kata Sandi</Label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B887F]" />
            <Input
              id="password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Memverifikasi...
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              Masuk ke Portal
            </>
          )}
        </Button>
      </form>

      {/* Demo Credentials Box */}
      <div className="rounded-2xl border border-[#E6ECE7] bg-[#F8FAF7] p-4 space-y-2.5">
        <p className="text-xs font-semibold text-[#1B2921]">
          Akun Demo Pengujian (Klik untuk isi otomatis):
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setEmail("admin@desaconnect.id");
              setPassword("AdminDesa2026!");
            }}
            className="rounded-xl border border-[#E6ECE7] bg-white px-3 py-2 text-left text-xs hover:border-[#176B45] transition-colors cursor-pointer"
          >
            <span className="font-semibold text-[#176B45] block">
              Admin Desa
            </span>
            <span className="text-[#7B887F]">admin@desaconnect.id</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail("petugas@desaconnect.id");
              setPassword("PetugasDesa2026!");
            }}
            className="rounded-xl border border-[#E6ECE7] bg-white px-3 py-2 text-left text-xs hover:border-[#176B45] transition-colors cursor-pointer"
          >
            <span className="font-semibold text-[#176B45] block">
              Petugas Desa
            </span>
            <span className="text-[#7B887F]">petugas@desaconnect.id</span>
          </button>
        </div>
      </div>
    </div>
  );
}
