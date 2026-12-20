import { KeyRound } from "lucide-react";
import { ForcedPasswordChangeForm } from "@/components/auth/forced-password-change-form";

export default function ChangePasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F8F5] px-4 py-10">
      <section className="w-full max-w-md space-y-6 rounded-3xl border border-[#E6ECE7] bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-2 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF5EF] text-[#176B45]">
            <KeyRound className="h-6 w-6" />
          </span>
          <h1 className="text-xl font-bold text-[#1B2921]">Buat kata sandi baru</h1>
          <p className="text-sm leading-6 text-[#7B887F]">
            Akun impor perlu mengganti kata sandi awal sebelum dapat menggunakan portal.
          </p>
        </div>
        <ForcedPasswordChangeForm />
      </section>
    </main>
  );
}
