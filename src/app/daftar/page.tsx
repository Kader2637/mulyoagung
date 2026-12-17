import Link from "next/link";
import { redirect } from "next/navigation";
import { UserRoundPlus } from "lucide-react";
import { PublicAuthLayout } from "@/components/auth/public-auth-layout";
import { RegisterForm } from "@/components/auth/register-form";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DaftarPage({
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

  const [profile, categories] = await Promise.all([
    prisma.villageProfile.findFirst({ select: { villageName: true } }),
    prisma.umkmCategory.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <PublicAuthLayout
      variant="register"
      villageName={profile?.villageName}
      panelTitle="Ruang tumbuh untuk warga dan usaha lokal."
      panelDescription="Buat akun warga untuk mengakses layanan, atau daftarkan UMKM agar usaha lokal dapat dikenal lebih luas."
      eyebrow="Mulai bergabung"
      title="Daftarkan akun"
      description="Lengkapi identitas dan pilih ruang yang sesuai. Admin Desa akan meninjau permohonan sebelum akun diaktifkan."
      icon={UserRoundPlus}
    >
      <div className="space-y-5">
        <RegisterForm redirectTo={redirectTo} categories={categories} />
        <p className="text-center text-sm text-[#7B887F]">
          Sudah memiliki akun?{" "}
          <Link
            href={
              redirectTo
                ? `/masuk?next=${encodeURIComponent(redirectTo)}`
                : "/masuk"
            }
            className="font-semibold text-[#176B45] hover:underline"
          >
            Masuk
          </Link>
        </p>
      </div>
    </PublicAuthLayout>
  );
}
