import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { Reveal } from "@/components/motion/primitives";

interface FooterProps {
  villageName?: string;
  address?: string;
  email?: string;
  phone?: string;
}

export function Footer({
  villageName = "Desa Mulyo Agung",
  address = "Alamat resmi Desa Mulyo Agung",
  email = "kontak@mulyoagung.desa.id",
  phone = "Telepon kantor desa",
}: FooterProps) {
  return (
    <footer className="mt-auto bg-[#0B1E14] text-white border-t border-white/10">
      <Reveal variant="fade-up">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand & Description */}
            <div className="space-y-4">
              <BrandLogo variant="dark" villageName={villageName} />
              <p className="text-sm leading-relaxed text-emerald-100/75">
                Platform digital desa untuk menghubungkan masyarakat dengan
                pemerintah {villageName}, mempermudah akses informasi, pelayanan
                publik, pengaduan, dan promosi UMKM lokal.
              </p>
              <div className="flex items-center gap-2.5 pt-1">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 text-emerald-100/80 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white/10 hover:text-white"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 text-emerald-100/80 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white/10 hover:text-white"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 text-emerald-100/80 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white/10 hover:text-white"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3v6Z"/></svg>
                </a>
              </div>
            </div>

            {/* Navigasi */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">
                Jelajahi
              </h4>
              <ul className="space-y-2.5 text-sm text-emerald-100/75">
                {[
                  { label: "Beranda", href: "/" },
                  { label: "Profil & Sejarah Desa", href: "/profil-desa" },
                  { label: "Perangkat Desa", href: "/perangkat-desa" },
                  { label: "Peta Interaktif", href: "/#peta-desa" },
                  { label: "Direktori UMKM", href: "/umkm" },
                  { label: "Berita & Agenda", href: "/berita" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="hover:text-emerald-300 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Layanan Cepat */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">
                Layanan Publik
              </h4>
              <ul className="space-y-2.5 text-sm text-emerald-100/75">
                {[
                  { label: "Informasi Administrasi", href: "/layanan" },
                  { label: "Kirim Pengaduan", href: "/pengaduan" },
                  { label: "Lacak Tiket Laporan", href: "/pengaduan/lacak" },
                  { label: "Portal Perangkat Desa", href: "/masuk" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="hover:text-emerald-300 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kontak Desa */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">
                Kontak Kantor Desa
              </h4>
              <ul className="space-y-3 text-sm text-emerald-100/75">
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                  <span>{address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-emerald-300 shrink-0" />
                  <span>{phone}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-emerald-300 shrink-0" />
                  <span>{email}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-emerald-100/60 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {villageName}. Hak
              cipta dilindungi.
            </p>
            <p className="font-medium text-emerald-100/80">
              Developed by{" "}
              <span className="text-emerald-300 font-semibold">
                Aether Nusantara
              </span>
            </p>
          </div>
        </div>
      </Reveal>
    </footer>
  );
}
