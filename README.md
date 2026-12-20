# Mulyoagung

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Fitur Admin & Sejarah Desa

Jalankan migrasi database dan data awal setelah mengatur `DATABASE_URL`:

```bash
npm run db:migrate
npm run db:seed
```

Saat deploy, pastikan `DATABASE_URL` pada server menunjuk ke database PostgreSQL server yang benar. Build otomatis menjalankan `prisma generate` sebelum Next.js memeriksa TypeScript. Terapkan migrasi setelah deploy dengan `npm run db:migrate`; jalankan `npm run db:seed` hanya jika ingin memasukkan atau memperbarui data contoh. Seed tidak dijalankan otomatis saat build agar data produksi tidak berubah tanpa sengaja.

Video intro drone di `public/videos/intro-drone.mp4` diambil dari Naveen G di [Pexels](https://www.pexels.com/video/drone-footage-of-village-houses-5488116/) dan dipotong menjadi klip singkat. Video Pexels dapat digunakan dan diubah berdasarkan [lisensi Pexels](https://www.pexels.com/license/).

Super Admin demo: `superadmin@mulyoagung.local` / `SuperAdmin2026!`. Ganti kata sandi demo sebelum aplikasi digunakan secara publik.

Demo role setelah menjalankan seed:

- Super Admin: `superadmin@mulyoagung.local` / `SuperAdmin2026!`
- Petugas: `petugas@mulyoagung.local` / `PetugasDesa2026!`
- Masyarakat: `warga@mulyoagung.local` / `WargaDesa2026!`
- UMKM: `umkm@mulyoagung.local` / `Umkm2026!`

Ganti kata sandi demo sebelum aplikasi digunakan secara publik. Pengelolaan konten administratif dilakukan oleh Super Admin; Petugas memiliki akses operasional yang dibatasi. Super Admin mengatur akses setiap fitur per role lewat **Akses Fitur**, slideshow lewat **Hero Slideshow**, kategori dan cerita beserta deskripsi/bukti lewat **Sejarah Desa**, serta kepala desa dan struktur perangkat per periode lewat **Struktur Perangkat**. Nama desa di logo, metadata, dan halaman publik mengikuti **Pengaturan Profil Desa**.

Contoh permohonan yang menunggu verifikasi tersedia setelah menjalankan seed:

- Warga: `warga.pending@mulyoagung.local` / `WargaPending2026!`
- UMKM: `umkm.pending@mulyoagung.local` / `UmkmPending2026!`

Akun contoh ini memakai NIK sintetis dan tidak bisa masuk sebelum disetujui dari **Persetujuan Pendaftaran**. Seed akan mengembalikan kedua akun contoh ke status menunggu agar alur approval dapat diuji kembali.

Seed berisi dua periode kepemimpinan dan susunan perangkat **simulasi** agar alur dapat diuji. Data tersebut bukan catatan pejabat sebenarnya dan tidak memiliki bukti resmi. Ganti dengan data dari arsip/SK yang sudah diverifikasi; setiap periode, profil jabatan, foto, dan sumber bukti dapat ditambah atau diedit dari panel Super Admin. Petugas, Masyarakat, dan UMKM memiliki panel sendiri; data pengaduan/pengajuan masyarakat dan profil usaha dibatasi ke akun pemilik.

## Manajemen Dusun

Setelah migration dan seed dijalankan, Super Admin dapat mengelola dusun melalui **Manajemen Dusun**. Setiap dusun memiliki halaman publik di `/dusun/[slug]` dan pengelolaan profil, statistik, galeri, berita, potensi, serta kegiatan pada halaman detail Super Admin. Dusun contoh seed tampil di publik dengan label **Data Demo** dan peringatan bahwa isinya bukan fakta; statistik contoh dan media demo tidak disajikan sebagai data faktual. Ganti dengan informasi terverifikasi sebelum digunakan sebagai profil resmi.

Migration dusun menambah tabel dusun, statistik, dan galeri; relasi berita, potensi, dan agenda ke dusun bersifat opsional agar konten desa yang sudah ada tetap kompatibel. Penghapusan dusun menghapus statistik/galeri terkait, tetapi mempertahankan berita, potensi, dan agenda dengan melepas relasi dusunnya.

## Upload Media dan Hosting VPS

Gambar diunggah dalam format aslinya, lalu dikompres dan dikonversi ke WebP di server (maksimal 25 MB sebelum kompresi; hasil maksimal 4 MB). Video MP4/WEBM dikonversi FFmpeg menjadi MP4 720p; berkas sumber dibatasi 50 MB. Pada Hostinger VPS, pasang FFmpeg dan jalankan aplikasi dengan Node.js. Bila FFmpeg tidak berada di `PATH`, set `FFMPEG_PATH` ke lokasi binary.

Jika VPS menggunakan Nginx sebagai reverse proxy, atur batas request sedikit di atas 50 MB (misalnya `client_max_body_size 60m`) dan timeout proxy yang cukup untuk proses video. Di Vercel, hubungkan Blob store ke project dan environment yang dipakai; SDK memakai kredensial OIDC yang disediakan Vercel. Untuk menjalankan lokal, hubungkan environment Development lalu jalankan `vercel env pull`. Untuk Hostinger atau hosting di luar Vercel, isi `BLOB_READ_WRITE_TOKEN` dengan **Read-Write Token** dari pengaturan Vercel Blob store (format token biasanya diawali `vercel_blob_rw_`), bukan nama store seperti `mulyoagung-blob`. Setelah mengubah environment, restart aplikasi atau deploy ulang.

Sebelum rilis, jalankan `npm run db:migrate` hanya setelah memastikan `DATABASE_URL` menunjuk database target yang benar dan cadangan database tersedia. Seed tidak wajib untuk hosting kosong. Template impor pengguna dapat diunduh dari menu **Manajemen Pengguna**; tanggal lahir pada Excel (`ddmmyyyy`) menjadi kata sandi awal dan tidak disimpan sebagai data profil. Akun impor diwajibkan mengganti kata sandi saat login pertama.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
