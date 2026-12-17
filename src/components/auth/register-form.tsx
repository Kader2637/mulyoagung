"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, LockKeyhole, Mail, Phone, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export function RegisterForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Konfirmasi kata sandi tidak cocok");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          confirmPassword,
        }),
      });
      const data: {
        error?: string;
        user?: { name: string };
      } = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Pendaftaran gagal");
        return;
      }

      toast.success(`Akun berhasil dibuat. Selamat datang, ${data.user?.name || name}.`);
      router.replace(redirectTo || "/masyarakat");
      router.refresh();
    } catch {
      toast.error("Tidak dapat menghubungi server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="register-name" className="font-semibold text-[#34463A]">
          Nama lengkap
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
            placeholder="Nama sesuai identitas"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="h-11 rounded-xl border-[#DCE7DE] bg-[#FBFCFB] pl-10 focus-visible:border-[#176B45] focus-visible:ring-[#176B45]/15"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-email" className="font-semibold text-[#34463A]">
          Email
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
            className="h-11 rounded-xl border-[#DCE7DE] bg-[#FBFCFB] pl-10 focus-visible:border-[#176B45] focus-visible:ring-[#176B45]/15"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-phone" className="font-semibold text-[#34463A]">
          Nomor telepon <span className="font-normal text-[#8A9890]">(opsional)</span>
        </Label>
        <div className="relative">
          <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9890]" />
          <Input
            id="register-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            minLength={9}
            maxLength={20}
            placeholder="08xxxxxxxxxx"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            className="h-11 rounded-xl border-[#DCE7DE] bg-[#FBFCFB] pl-10 focus-visible:border-[#176B45] focus-visible:ring-[#176B45]/15"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="register-password" className="font-semibold text-[#34463A]">
            Kata sandi
          </Label>
          <div className="relative">
            <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9890]" />
            <Input
              id="register-password"
              name="new-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              placeholder="Minimal 8 karakter"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 rounded-xl border-[#DCE7DE] bg-[#FBFCFB] pl-10 focus-visible:border-[#176B45] focus-visible:ring-[#176B45]/15"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="register-confirm-password"
            className="font-semibold text-[#34463A]"
          >
            Ulangi kata sandi
          </Label>
          <div className="relative">
            <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9890]" />
            <Input
              id="register-confirm-password"
              name="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              placeholder="Ulangi kata sandi"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="h-11 rounded-xl border-[#DCE7DE] bg-[#FBFCFB] pl-10 focus-visible:border-[#176B45] focus-visible:ring-[#176B45]/15"
            />
          </div>
        </div>
      </div>

      <p className="rounded-xl border border-[#E4EBE5] bg-[#F7FAF7] px-3.5 py-3 text-xs leading-relaxed text-[#69776E]">
        Pendaftaran mandiri membuat akun Masyarakat. Akun Petugas Desa dan UMKM
        disiapkan oleh Super Admin.
      </p>

      <Button
        type="submit"
        size="lg"
        className="h-12 w-full rounded-xl bg-[#176B45] font-semibold shadow-[0_8px_18px_-8px_rgba(23,107,69,0.7)] transition-all hover:bg-[#135838]"
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Membuat akun…
          </>
        ) : (
          "Daftar"
        )}
      </Button>
    </form>
  );
}
