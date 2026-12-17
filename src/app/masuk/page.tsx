import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LockKeyhole } from "lucide-react";
import { PublicAuthLayout } from "@/components/auth/public-auth-layout";
import { LoginForm } from "@/components/auth/login-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const redirectTo =
    next?.startsWith("/") && !next.startsWith("//") && !next.includes("\\")
      ? next
      : undefined;
  const session = await getSession();
  if (session) {
    redirect(
      redirectTo ||
        (session.role === "SUPERADMIN" || session.role === "ADMIN_DESA"
          ? "/superadmin"
          : session.role === "PETUGAS_DESA"
            ? "/petugas"
            : session.role === "UMKM"
              ? "/umkm-panel"
              : "/masyarakat")
    );
  }
  const profile = await prisma.villageProfile.findFirst({
    select: { villageName: true },
  });

  return (
    <PublicAuthLayout
      villageName={profile?.villageName}
      panelTitle="Lebih dekat dengan layanan desa."
      panelDescription="Masuk ke ruang warga untuk mengurus layanan, mengikuti informasi, dan terhubung dengan pelaku usaha lokal."
      eyebrow="Akses akun"
      title="Selamat datang kembali"
      description="Masuk dengan akun terdaftar untuk melanjutkan."
      icon={LockKeyhole}
    >
      <div className="space-y-6">
        <LoginForm redirectTo={redirectTo} />
        <p className="text-center text-sm text-[#7B887F]">
          Belum punya akun?{" "}
          <Link
            href={
              redirectTo
                ? `/daftar?next=${encodeURIComponent(redirectTo)}`
                : "/daftar"
            }
            className="font-semibold text-[#176B45] hover:underline"
          >
            Daftar warga atau UMKM
          </Link>
        </p>
      </div>
    </PublicAuthLayout>
  );
}
