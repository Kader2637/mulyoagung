import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ADMIN_FEATURES, defaultFeatureAccess } from "../src/lib/admin-features";
import { seedDemoUmkmProducts } from "./umkm-product-seeds";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Desa Mulyo Agung database...");

  // 1. Roles
  const superAdminRole = await prisma.role.upsert({
    where: { code: "SUPERADMIN" },
    update: {},
    create: {
      code: "SUPERADMIN",
      name: "Super Admin",
      description: "Mengelola konfigurasi sistem, hak akses fitur, konten hero, dan sejarah Desa Mulyo Agung.",
    },
  });

  const petugasRole = await prisma.role.upsert({
    where: { code: "PETUGAS_DESA" },
    update: {},
    create: {
      code: "PETUGAS_DESA",
      name: "Petugas Desa",
      description: "Memproses pengaduan masyarakat, memperbarui status pelayanan, dan mengelola data operasional.",
    },
  });

  const masyarakatRole = await prisma.role.upsert({
    where: { code: "MASYARAKAT" },
    update: {},
    create: {
      code: "MASYARAKAT",
      name: "Masyarakat",
      description: "Mengakses informasi desa, menelusuri UMKM, mengirim pengaduan, dan melacak tiket.",
    },
  });

  const umkmRole = await prisma.role.upsert({
    where: { code: "UMKM" },
    update: {},
    create: {
      code: "UMKM",
      name: "UMKM",
      description: "Mengelola profil dan informasi usaha milik sendiri.",
    },
  });

  for (const role of [petugasRole, masyarakatRole, umkmRole]) {
    for (const feature of ADMIN_FEATURES) {
      await prisma.roleFeatureAccess.upsert({
        where: {
          roleId_featureKey: { roleId: role.id, featureKey: feature.key },
        },
        update: {},
        create: {
          roleId: role.id,
          featureKey: feature.key,
          enabled: defaultFeatureAccess(role.code, feature.key),
        },
      });
    }
  }

  const legacyProfile = await prisma.villageProfile.findFirst();
  if (
      legacyProfile?.isDemoData &&
      legacyProfile.villageName === "Desa Sukamaju"
  ) {
      await prisma.villageProfile.update({
          where: { id: legacyProfile.id },
        data: {
          villageName: "Desa Mulyo Agung",
          district: "Isi nama kecamatan resmi",
          regency: "Isi nama kabupaten/kota resmi",
          province: "Isi nama provinsi resmi",
          tagline: "Mengenal Potensi, Sejarah, dan Layanan Desa Mulyo Agung.",
          description:
            "Data profil ini merupakan contoh demo untuk Desa Mulyo Agung. Lengkapi dengan profil resmi, potensi lokal, dan informasi pelayanan desa.",
          vision:
            "Contoh visi: terwujudnya Desa Mulyo Agung yang maju, transparan, dan sejahtera melalui gotong royong. Sesuaikan dengan visi resmi desa.",
          mission:
            "Contoh misi demo:\n1. Meningkatkan kualitas pelayanan publik.\n2. Mengembangkan potensi lokal dan UMKM.\n3. Memperkuat partisipasi masyarakat.\n\nSesuaikan dengan misi resmi Desa Mulyo Agung.",
          history:
            "Konten ini hanya contoh demo, bukan catatan sejarah terverifikasi. Lengkapi berdasarkan arsip desa, dokumen resmi, dan keterangan narasumber yang dapat diverifikasi.",
          address: "Alamat kantor Desa Mulyo Agung (lengkapi alamat resmi)",
          email: "kontak@mulyoagung.desa.id",
          phone: "Isi nomor telepon resmi",
          whatsapp: null,
        },
      });

      await prisma.villageTimelineItem.updateMany({
        where: { title: "Cikal Bakal Berdirinya Desa Sukamaju" },
        data: {
          year: "Contoh demo",
          title: "Contoh: Sejarah Desa Mulyo Agung",
          description:
            "Konten demo saja, bukan fakta sejarah. Ganti dengan riwayat yang telah diverifikasi melalui arsip dan narasumber resmi desa.",
        },
      });
      await prisma.villageTimelineItem.updateMany({
        where: { title: "Transformasi Digital Bersama DesaConnect" },
        data: {
          title: "Contoh: Transformasi Digital Desa Mulyo Agung",
          description:
            "Contoh konten demo. Sesuaikan dengan kegiatan dan dokumentasi resmi Desa Mulyo Agung.",
        },
      });
      await prisma.villageTimelineItem.updateMany({
        where: { title: "Pembangunan Balai Desa & Sarana Pendidikan" },
        data: {
          year: "Contoh demo",
          title: "Contoh: Pembangunan Fasilitas Desa",
          description:
            "Konten demo saja, bukan fakta sejarah. Ganti dengan dokumentasi pembangunan yang telah diverifikasi.",
        },
      });
      await prisma.villageTimelineItem.updateMany({
        where: { title: "Kebangkitan Sentra UMKM & Wisata Desa" },
        data: {
          year: "Contoh demo",
          title: "Contoh: Perkembangan Potensi Lokal",
          description:
            "Konten demo saja. Lengkapi dengan informasi dan sumber resmi tentang perkembangan potensi Desa Mulyo Agung.",
        },
      });
      await prisma.umkm.updateMany({
        where: { name: "Kopi Lereng Sukamaju" },
        data: { name: "Kopi Lokal Mulyo Agung" },
      });
      await prisma.news.updateMany({
        where: { slug: "peluncuran-platform-digital-desaconnect" },
        data: {
          slug: "contoh-peluncuran-portal-digital-mulyo-agung",
          title: "Contoh: Peluncuran Portal Digital Desa Mulyo Agung",
          excerpt: "Contoh berita demo untuk portal informasi, pengaduan, dan promosi UMKM Desa Mulyo Agung.",
          content:
            "Ini adalah berita demo, bukan catatan kegiatan resmi. Ganti dengan informasi dan dokumentasi kegiatan Desa Mulyo Agung yang telah diverifikasi.",
        },
      });
      await prisma.news.updateMany({
        where: { slug: "pelatihan-pemasaran-digital-umkm" },
        data: {
          content:
            "Contoh berita demo. Lengkapi dengan kegiatan pemasaran digital yang benar-benar dilaksanakan di Desa Mulyo Agung beserta dokumentasi resminya.",
        },
      });
      await prisma.announcement.updateMany({
        where: { slug: "jadwal-pelayanan-administrasi-libur-nasional" },
        data: {
          content:
            "Contoh pengumuman demo. Ganti dengan jadwal pelayanan resmi Desa Mulyo Agung sebelum dipublikasikan.",
        },
      });
      await prisma.announcement.updateMany({
        where: { slug: "pendataan-ulang-umkm-katalog-digital" },
        data: {
          content:
            "Contoh pengumuman demo. Sesuaikan petunjuk pendaftaran UMKM dengan prosedur resmi Desa Mulyo Agung.",
        },
      });
      await prisma.villageLocation.updateMany({
        where: { name: "Kantor Kepala Desa Sukamaju" },
        data: {
          name: "Kantor Desa Mulyo Agung",
          description: "Lokasi kantor pemerintahan Desa Mulyo Agung (sesuaikan dengan lokasi resmi).",
          address: "Alamat kantor Desa Mulyo Agung",
        },
      });
      await prisma.villageLocation.updateMany({
        where: { name: "SDN 01 Sukamaju" },
        data: {
          name: "Sekolah Desa Mulyo Agung",
          description: "Contoh fasilitas pendidikan. Sesuaikan dengan data resmi Desa Mulyo Agung.",
        },
      });
      await prisma.villageLocation.updateMany({
        where: { name: "Sentra Kopi Lereng Sukamaju" },
        data: {
          name: "Sentra Produk Lokal Mulyo Agung",
          description: "Contoh lokasi produk lokal. Sesuaikan dengan data resmi Desa Mulyo Agung.",
        },
      });
      await prisma.villageAgenda.updateMany({
        where: { location: "Aula Balai Desa Sukamaju" },
        data: { location: "Balai Desa Mulyo Agung (lengkapi lokasi resmi)" },
      });
      await prisma.villageGalleryItem.updateMany({
        where: { title: "Proses Sangrai Kopi Lereng Sukamaju" },
        data: { title: "Contoh Demo: Proses Sangrai Produk Lokal Mulyo Agung" },
      });
      await prisma.complaintUpdate.updateMany({
        where: { note: "Laporan berhasil diterima oleh sistem DesaConnect." },
        data: { note: "Laporan demo diterima oleh portal Desa Mulyo Agung." },
      });
      await prisma.activityLog.updateMany({
        where: { details: "Inisialisasi data awal DesaConnect (Demo)" },
        data: { details: "Inisialisasi data awal Desa Mulyo Agung (Demo)" },
      });
  }

  // 2. Users
  const superAdminPass = await bcrypt.hash("SuperAdmin2026!", 12);
  const petugasPass = await bcrypt.hash("PetugasDesa2026!", 12);
  const wargaPass = await bcrypt.hash("WargaDesa2026!", 12);
  const umkmPass = await bcrypt.hash("Umkm2026!", 12);

  const demoEmailRenames = [
    ["superadmin@desaconnect.id", "superadmin@mulyoagung.local"],
    ["petugas@desaconnect.id", "petugas@mulyoagung.local"],
    ["warga@desaconnect.id", "warga@mulyoagung.local"],
  ] as const;
  for (const [oldEmail, newEmail] of demoEmailRenames) {
    const [oldUser, currentUser] = await Promise.all([
      prisma.user.findUnique({ where: { email: oldEmail }, select: { id: true } }),
      prisma.user.findUnique({ where: { email: newEmail }, select: { id: true } }),
    ]);
    if (oldUser && !currentUser) {
      await prisma.user.update({
        where: { id: oldUser.id },
        data: { email: newEmail },
      });
    }
  }

  await prisma.user.updateMany({
    where: { role: { code: "ADMIN_DESA" } },
    data: { isActive: false },
  });

  const adminUser = await prisma.user.upsert({
    where: { email: "superadmin@mulyoagung.local" },
    update: {
      name: "Super Admin Mulyo Agung",
      roleId: superAdminRole.id,
      isActive: true,
    },
    create: {
      name: "Super Admin Mulyo Agung",
      email: "superadmin@mulyoagung.local",
      passwordHash: superAdminPass,
      roleId: superAdminRole.id,
    },
  });

  const petugasUser = await prisma.user.upsert({
    where: { email: "petugas@mulyoagung.local" },
    update: { roleId: petugasRole.id, isActive: true },
    create: {
      name: "Siti Rahmawati (Petugas Pelayanan)",
      email: "petugas@mulyoagung.local",
      phone: "081298765432",
      passwordHash: petugasPass,
      roleId: petugasRole.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "warga@mulyoagung.local" },
    update: { roleId: masyarakatRole.id, isActive: true },
    create: {
      name: "Andi Pratama",
      email: "warga@mulyoagung.local",
      phone: "085612345678",
      passwordHash: wargaPass,
      roleId: masyarakatRole.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "umkm@mulyoagung.local" },
    update: { roleId: umkmRole.id, isActive: true },
    create: {
      name: "Rina Kurnia (Demo UMKM)",
      email: "umkm@mulyoagung.local",
      phone: "081234567890",
      passwordHash: umkmPass,
      roleId: umkmRole.id,
    },
  });

  const pendingCitizenPassword = await bcrypt.hash("WargaPending2026!", 12);
  await prisma.user.upsert({
    where: { email: "warga.pending@mulyoagung.local" },
    update: {
      name: "Contoh Warga Menunggu Verifikasi",
      phone: "081234567801",
      nik: "9999999999999991",
      address: "Dusun Contoh, Desa Mulyo Agung",
      rt: "001",
      rw: "002",
      registrationStatus: "PENDING",
      approvalNote: null,
      reviewedAt: null,
      passwordHash: pendingCitizenPassword,
      roleId: masyarakatRole.id,
      isActive: false,
    },
    create: {
      name: "Contoh Warga Menunggu Verifikasi",
      email: "warga.pending@mulyoagung.local",
      phone: "081234567801",
      nik: "9999999999999991",
      address: "Dusun Contoh, Desa Mulyo Agung",
      rt: "001",
      rw: "002",
      registrationStatus: "PENDING",
      passwordHash: pendingCitizenPassword,
      roleId: masyarakatRole.id,
      isActive: false,
    },
  });
  const pendingUmkmPassword = await bcrypt.hash("UmkmPending2026!", 12);
  const pendingUmkmUser = await prisma.user.upsert({
    where: { email: "umkm.pending@mulyoagung.local" },
    update: {
      name: "Contoh Pelaku UMKM Menunggu Verifikasi",
      phone: "081234567802",
      nik: "9999999999999992",
      address: "Dusun Contoh, Desa Mulyo Agung",
      rt: "003",
      rw: "002",
      registrationStatus: "PENDING",
      approvalNote: null,
      reviewedAt: null,
      passwordHash: pendingUmkmPassword,
      roleId: umkmRole.id,
      isActive: false,
    },
    create: {
      name: "Contoh Pelaku UMKM Menunggu Verifikasi",
      email: "umkm.pending@mulyoagung.local",
      phone: "081234567802",
      nik: "9999999999999992",
      address: "Dusun Contoh, Desa Mulyo Agung",
      rt: "003",
      rw: "002",
      registrationStatus: "PENDING",
      passwordHash: pendingUmkmPassword,
      roleId: umkmRole.id,
      isActive: false,
    },
  });

  // 3. Village Profile (Demo)
  const existingProfile = await prisma.villageProfile.findFirst();
  if (!existingProfile) {
    await prisma.villageProfile.create({
      data: {
        villageName: "Desa Mulyo Agung",
        district: "Isi nama kecamatan resmi",
        regency: "Isi nama kabupaten/kota resmi",
        province: "Isi nama provinsi resmi",
        tagline: "Mengenal Potensi, Sejarah, dan Layanan Desa Mulyo Agung.",
        description:
          "Data profil ini merupakan contoh demo untuk Desa Mulyo Agung. Lengkapi dengan profil resmi, potensi lokal, dan informasi pelayanan desa.",
        vision:
          "Contoh visi: terwujudnya Desa Mulyo Agung yang maju, transparan, dan sejahtera melalui gotong royong. Sesuaikan dengan visi resmi desa.",
        mission:
          "Contoh misi demo:\n1. Meningkatkan kualitas pelayanan publik.\n2. Mengembangkan potensi lokal dan UMKM.\n3. Memperkuat partisipasi masyarakat.\n\nSesuaikan dengan misi resmi Desa Mulyo Agung.",
        history:
          "Konten ini hanya contoh demo, bukan catatan sejarah terverifikasi. Lengkapi berdasarkan arsip desa, dokumen resmi, dan keterangan narasumber yang dapat diverifikasi.",
        address: "Alamat kantor Desa Mulyo Agung (lengkapi alamat resmi)",
        email: "kontak@mulyoagung.desa.id",
        phone: "Isi nomor telepon resmi",
        whatsapp: null,
        heroImageUrl: "/images/hero-village.jpg",
        latitude: -6.914744,
        longitude: 107.717613,
        isDemoData: true,
      },
    });
  }

  // 4. Village Statistics (Demo)
  const stats = [
    { key: "population", label: "Jumlah Penduduk", value: 4820, unit: "Jiwa", icon: "Users", displayOrder: 1, isDemoData: true },
    { key: "umkm", label: "Jumlah UMKM Terdaftar", value: 64, unit: "Usaha", icon: "Store", displayOrder: 2, isDemoData: true },
    { key: "hamlets", label: "Jumlah Dusun / RW", value: 8, unit: "Dusun", icon: "MapPin", displayOrder: 3, isDemoData: true },
    { key: "public_facilities", label: "Fasilitas Umum", value: 22, unit: "Titik", icon: "Building2", displayOrder: 4, isDemoData: true },
  ];

  for (const s of stats) {
    await prisma.villageStatistic.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  // 5. Complaint Categories
  const complaintCategories = [
    { name: "Infrastruktur", slug: "infrastruktur", description: "Jalan rusak, jembatan, drainase, dan penerangan jalan." },
    { name: "Kebersihan", slug: "kebersihan", description: "Pengelolaan sampah, TPS liar, dan kebersihan lingkungan." },
    { name: "Lingkungan", slug: "lingkungan", description: "Banjir, pohon tumbang, polusi, dan pelestarian alam." },
    { name: "Fasilitas Umum", slug: "fasilitas-umum", description: "Posyandu, balai desa, taman, dan sarana olahraga." },
    { name: "Pelayanan Publik", slug: "pelayanan-publik", description: "Kualitas layanan administrasi dan perangkat desa." },
    { name: "Lainnya", slug: "lainnya", description: "Aspirasi atau laporan lain di luar kategori utama." },
  ];

  const catMap: Record<string, string> = {};
  for (const c of complaintCategories) {
    const created = await prisma.complaintCategory.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    catMap[c.slug] = created.id;
  }

  // 6. UMKM Categories
  const umkmCategories = [
    { name: "Kuliner", slug: "kuliner", description: "Makanan tradisional, jajanan pasar, dan minuman khas desa." },
    { name: "Kerajinan", slug: "kerajinan", description: "Anyaman bambu, kriya kayu, dan cinderamata lokal." },
    { name: "Pertanian & Olahan", slug: "pertanian-olahan", description: "Hasil tani segar, kopi desa, madu, dan olahan pangan." },
    { name: "Fashion & Batik", slug: "fashion-batik", description: "Tenun, batik tulis desa, dan konveksi lokal." },
    { name: "Jasa", slug: "jasa", description: "Layanan bengkel, jahit, katering, dan jasa warga." },
  ];

  const umkmCatMap: Record<string, string> = {};
  for (const c of umkmCategories) {
    const created = await prisma.umkmCategory.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    umkmCatMap[c.slug] = created.id;
  }

  // 7. UMKM Items
  const umkms = [
    {
      name: "Kopi Lokal Mulyo Agung",
      slug: "kopi-lereng-sukamaju",
      ownerName: "H. Dadang Kurnia",
      description: "Kopi arabika dan robusta pilihan yang ditanam di ketinggian lereng desa, diolah secara tradisional untuk menjaga cita rasa autentik.",
      products: "Arabika Honey 250g, Robusta Sangrai 250g, Kopi Tubruk Kemasan",
      priceRange: "Rp25.000 - Rp85.000",
      location: "Dusun 02 Mekarsari RT 03/RW 02",
      whatsapp: "6281234567801",
      imageUrl: "/images/umkm-kopi.jpg",
      isFeatured: true,
      latitude: -6.9125,
      longitude: 107.7155,
      categoryId: umkmCatMap["pertanian-olahan"],
    },
    {
      name: "Anyaman Bambu Karya Mandiri",
      slug: "anyaman-bambu-karya-mandiri",
      ownerName: "Ibu Aminah",
      description: "Kerajinan tangan berbahan dasar bambu tali pilihan seperti besek, tudung saji, lampu hias, dan keranjang hampers ramah lingkungan.",
      products: "Besek Bambu, Tudung Saji, Lampu Gantung Bambu, Keranjang Hampers",
      priceRange: "Rp15.000 - Rp150.000",
      location: "Dusun 04 Harapan RT 01/RW 04",
      whatsapp: "6281234567802",
      imageUrl: "/images/umkm-bambu.jpg",
      isFeatured: true,
      latitude: -6.9162,
      longitude: 107.7212,
      categoryId: umkmCatMap["kerajinan"],
    },
    {
      name: "Dapur Kue Ibu Sari",
      slug: "dapur-kue-ibu-sari",
      ownerName: "Ibu Sari Wulandari",
      description: "Menyediakan aneka jajanan pasar tradisional, kue basah, dan snack box untuk acara hajatan, rapat desa, maupun oleh-oleh keluarga.",
      products: "Klepon Gula Aren, Kue Lumpur, Risoles Mayo, Paket Snack Box",
      priceRange: "Rp3.000 - Rp35.000",
      location: "Dusun 01 Krajan RT 02/RW 01",
      whatsapp: "6281234567803",
      imageUrl: "/images/umkm-kue.jpg",
      isFeatured: true,
      latitude: -6.9141,
      longitude: 107.7189,
      categoryId: umkmCatMap["kuliner"],
    },
    {
      name: "Batik Tulis Sekar Desa",
      slug: "batik-tulis-sekar-desa",
      ownerName: "Mbak Ratna Dewi",
      description: "Rumah produksi batik tulis bermotif flora khas desa dengan pewarna alami yang ramah lingkungan.",
      products: "Kain Batik Tulis 2m, Kemeja Batik, Selendang Ecoprint",
      priceRange: "Rp120.000 - Rp450.000",
      location: "Dusun 03 Pasirwangi RT 05/RW 03",
      whatsapp: "6281234567804",
      imageUrl: "/images/umkm-batik.jpg",
      isFeatured: false,
      latitude: -6.9178,
      longitude: 107.7142,
      categoryId: umkmCatMap["fashion-batik"],
    },
  ];

  for (const u of umkms) {
    await prisma.umkm.upsert({
      where: { slug: u.slug },
      update: {},
      create: u,
    });
  }
  await prisma.umkm.upsert({
    where: { slug: "contoh-warung-rempah-pending" },
    update: {
      name: "Warung Rempah Contoh",
      ownerName: pendingUmkmUser.name,
      description: "Contoh permohonan UMKM untuk menguji alur verifikasi akun.",
      products: "Minuman rempah dan jamu tradisional",
      location: "Dusun Contoh RT 003/RW 002",
      whatsapp: "6281234567802",
      categoryId: umkmCatMap["kuliner"],
      ownerId: pendingUmkmUser.id,
      isActive: false,
      isFeatured: false,
    },
    create: {
      name: "Warung Rempah Contoh",
      slug: "contoh-warung-rempah-pending",
      ownerName: pendingUmkmUser.name,
      description: "Contoh permohonan UMKM untuk menguji alur verifikasi akun.",
      products: "Minuman rempah dan jamu tradisional",
      location: "Dusun Contoh RT 003/RW 002",
      whatsapp: "6281234567802",
      categoryId: umkmCatMap["kuliner"],
      ownerId: pendingUmkmUser.id,
      isActive: false,
      isFeatured: false,
    },
  });
  const demoUmkmUser = await prisma.user.findUnique({
    where: { email: "umkm@mulyoagung.local" },
  });
  const demoUmkm = await prisma.umkm.findUnique({
    where: { slug: "dapur-kue-ibu-sari" },
  });
  if (demoUmkmUser && demoUmkm && !demoUmkm.ownerId) {
    await prisma.umkm.update({
      where: { id: demoUmkm.id },
      data: { ownerId: demoUmkmUser.id },
    });
  }
  await seedDemoUmkmProducts(prisma);

  // 8. News
  const newsItems = [
    {
      title: "Contoh: Peluncuran Portal Digital Desa Mulyo Agung",
      slug: "contoh-peluncuran-portal-digital-mulyo-agung",
      category: "Berita Desa",
      excerpt: "Contoh berita demo untuk portal informasi, pengaduan, dan promosi UMKM Desa Mulyo Agung.",
      content:
        "Ini adalah berita demo, bukan catatan kegiatan resmi. Ganti dengan informasi dan dokumentasi kegiatan Desa Mulyo Agung yang telah diverifikasi.",
      imageUrl: "/images/news-launch.jpg",
      authorId: adminUser.id,
    },
    {
      title: "Kerja Bakti Normalisasi Saluran Irigasi Dusun Mekarsari",
      slug: "kerja-bakti-normalisasi-saluran-irigasi",
      category: "Kegiatan Masyarakat",
      excerpt: "Ratusan warga bergotong royong membersihkan saluran irigasi pertanian guna mengantisipasi musim penghujan dan menjaga pasokan air sawah.",
      content:
        "Warga Dusun Mekarsari bersama perangkat desa dan karang taruna melaksanakan kegiatan kerja bakti pembersihan saluran irigasi sepanjang 1,5 kilometer.\n\nKegiatan ini bertujuan memperlancar aliran air menuju lahan pertanian warga sekaligus mencegah genangan saat curah hujan tinggi.",
      imageUrl: "/images/news-gotongroyong.jpg",
      authorId: adminUser.id,
    },
    {
      title: "Pelatihan Pemasaran Digital untuk Pelaku UMKM Desa",
      slug: "pelatihan-pemasaran-digital-umkm",
      category: "Ekonomi",
      excerpt: "Sebanyak 35 pelaku UMKM mengikuti workshop foto produk dan optimalisasi WhatsApp Business bersama tim KKN Sistem Informasi.",
      content:
        "Contoh berita demo. Lengkapi dengan kegiatan pemasaran digital yang benar-benar dilaksanakan di Desa Mulyo Agung beserta dokumentasi resminya.",
      imageUrl: "/images/news-umkm.jpg",
      authorId: petugasUser.id,
    },
    {
      title: "Posyandu Balita dan Lansia Rutin Bulan Ini Berjalan Lancar",
      slug: "posyandu-balita-dan-lansia-rutin",
      category: "Kegiatan Masyarakat",
      excerpt: "Kader Posyandu bersama bidan desa melayani pemeriksaan kesehatan berkala bagi balita, ibu hamil, dan lansia di Balai Dusun 01.",
      content:
        "Pelayanan kesehatan dasar masyarakat melalui Posyandu kembali digelar dengan antusiasme tinggi dari warga. Kegiatan meliputi penimbangan balita, pemberian makanan tambahan bergizi, serta cek tekanan darah bagi lansia.",
      imageUrl: "/images/news-posyandu.jpg",
      authorId: petugasUser.id,
    },
  ];

  for (const n of newsItems) {
    await prisma.news.upsert({
      where: { slug: n.slug },
      update: {},
      create: n,
    });
  }

  // 9. Announcements
  const announcements = [
    {
      title: "Jadwal Pelayanan Administrasi Selama Libur Nasional",
      slug: "jadwal-pelayanan-administrasi-libur-nasional",
      category: "Layanan",
      priority: "PENTING",
      content:
        "Contoh pengumuman demo. Ganti dengan jadwal pelayanan resmi Desa Mulyo Agung sebelum dipublikasikan.",
      authorId: adminUser.id,
    },
    {
      title: "Undangan Musyawarah Perencanaan Pembangunan Desa (Musrenbangdes)",
      slug: "undangan-musrenbangdes-2026",
      category: "Pemerintahan",
      priority: "MENDESAK",
      content:
        "Mengundang ketua RT/RW, tokoh masyarakat, perwakilan pemuda, dan pelaku UMKM untuk hadir dalam Musrenbangdes pada hari Kamis pukul 09.00 WIB di Aula Balai Desa.",
      authorId: adminUser.id,
    },
    {
      title: "Pembukaan Pendataan Ulang UMKM untuk Katalog Digital Desa",
      slug: "pendataan-ulang-umkm-katalog-digital",
      category: "Kegiatan",
      priority: "NORMAL",
      content:
        "Contoh pengumuman demo. Sesuaikan petunjuk pendaftaran UMKM dengan prosedur resmi Desa Mulyo Agung.",
      authorId: petugasUser.id,
    },
  ];

  for (const a of announcements) {
    await prisma.announcement.upsert({
      where: { slug: a.slug },
      update: {},
      create: a,
    });
  }

  // 10. Village Potentials
  const potentials = [
    {
      title: "Lahan Pertanian Padi & Sayuran Organik",
      slug: "pertanian-padi-sayuran-organik",
      category: "Pertanian",
      summary: "Hamparan sawah terasering dan kebun sayuran dataran tinggi menjadi tulang punggung ketahanan pangan desa.",
      description:
        "Lebih dari 45% wilayah desa merupakan lahan pertanian produktif dengan sistem irigasi teknis yang terjaga. Kelompok tani desa kini mengembangkan budidaya padi sehat dan sayuran organik bernilai jual tinggi.",
      location: "Dusun Mekarsari & Dusun Pasirwangi",
      imageUrl: "/images/potential-pertanian.jpg",
    },
    {
      title: "Bukit Panorama & Wisata Alam Curug Desa",
      slug: "wisata-alam-bukit-panorama",
      category: "Wisata",
      summary: "Destinasi wisata alam keluarga dengan pemandangan matahari terbit, jalur trekking ringan, dan area berkemah.",
      description:
        "Dikelola oleh Pokdarwis desa, kawasan Bukit Panorama menawarkan udara sejuk, gardu pandang bambu, serta wisata edukasi alam bagi pengunjung lokal maupun luar daerah.",
      location: "Kawasan Perbukitan Utara Desa",
      imageUrl: "/images/potential-wisata.jpg",
    },
    {
      title: "Produk Olahan Kopi & Madu Hutan",
      slug: "produk-lokal-kopi-madu",
      category: "Produk Lokal",
      summary: "Komoditas unggulan desa berupa kopi sangrai lereng dan madu murni hasil budidaya lebah lokal.",
      description:
        "Produk olahan desa telah dipasarkan ke berbagai kota melalui kemitraan koperasi desa dan platform digital.",
      location: "Sentra Produk Unggulan Dusun 02",
      imageUrl: "/images/potential-produk.jpg",
    },
    {
      title: "Seni Tradisional Angklung & Tari Kreasi Desa",
      slug: "budaya-seni-tradisional-desa",
      category: "Budaya",
      summary: "Pelestarian seni musik tradisional dan pertunjukan budaya rutin pada setiap perayaan hari besar desa.",
      description:
        "Sanggar budaya desa aktif membina generasi muda dalam melestarikan kesenian daerah agar tetap hidup dan menjadi daya tarik wisata budaya.",
      location: "Sanggar Budaya Balai Desa",
      imageUrl: "/images/potential-budaya.jpg",
    },
    {
      title: "Sentra Kerajinan Anyaman Bambu",
      slug: "kerajinan-anyaman-bambu",
      category: "Kerajinan",
      summary: "Karya kriya bambu bernilai estetika tinggi yang dikerjakan secara turun-temurun oleh pengrajin lokal.",
      description:
        "Pengrajin desa menghasilkan berbagai produk ramah lingkungan mulai dari peralatan rumah tangga hingga dekorasi interior modern.",
      location: "Dusun 04 Harapan",
      imageUrl: "/images/potential-kerajinan.jpg",
    },
  ];

  for (const p of potentials) {
    await prisma.villagePotential.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }

  // 11. Public Services & Requirements
  const services = [
    {
      title: "Surat Pengantar",
      slug: "surat-pengantar",
      category: "Administrasi",
      summary: "Informasi persyaratan dan pengajuan awal surat pengantar RT/RW untuk keperluan administrasi kependudukan.",
      description:
        "Layanan ini menyediakan informasi lengkap mengenai dokumen yang perlu disiapkan serta pengajuan awal sebelum verifikasi dan penerbitan surat resmi di Kantor Desa.",
      procedure:
        "1. Siapkan dokumen persyaratan asli dan fotokopi.\n2. Ajukan permohonan awal secara online atau datang langsung ke loket pelayanan desa.\n3. Petugas desa memverifikasi kelengkapan berkas.\n4. Surat resmi ditandatangani oleh Kepala Desa/Sekretaris Desa dan siap diambil di kantor desa.",
      estimatedTime: "1 Hari Kerja (setelah berkas lengkap)",
      fee: "Gratis",
      requirements: [
        { title: "Fotokopi KTP-el Pemohon", description: "1 lembar yang masih berlaku", isRequired: true, displayOrder: 1 },
        { title: "Fotokopi Kartu Keluarga (KK)", description: "1 lembar terbaru", isRequired: true, displayOrder: 2 },
        { title: "Surat Pengantar RT/RW", description: "Ditandatangani Ketua RT dan RW setempat", isRequired: true, displayOrder: 3 },
      ],
    },
    {
      title: "Surat Keterangan Domisili",
      slug: "surat-keterangan-domisili",
      category: "Administrasi",
      summary: "Panduan pengurusan surat keterangan tempat tinggal resmi bagi warga maupun pendatang.",
      description:
        "Surat Keterangan Domisili digunakan untuk keperluan perbankan, pendaftaran sekolah, pekerjaan, maupun administrasi lainnya. Penerbitan surat resmi tetap melalui proses verifikasi perangkat desa.",
      procedure:
        "1. Melengkapi formulir pengajuan awal.\n2. Membawa bukti kependudukan dan pengantar RT/RW.\n3. Verifikasi data oleh petugas pelayanan desa.\n4. Penandatanganan dan pengambilan dokumen fisik di Kantor Desa.",
      estimatedTime: "1 - 2 Hari Kerja",
      fee: "Gratis",
      requirements: [
        { title: "KTP-el Asli & Fotokopi", description: "Atau surat keterangan pindah bagi pendatang", isRequired: true, displayOrder: 1 },
        { title: "Fotokopi Kartu Keluarga", description: "1 lembar", isRequired: true, displayOrder: 2 },
        { title: "Pengantar RT/RW Setempat", description: "Menyatakan pemohon benar berdomisili di wilayah tersebut", isRequired: true, displayOrder: 3 },
      ],
    },
    {
      title: "Surat Keterangan Usaha",
      slug: "surat-keterangan-usaha",
      category: "Administrasi",
      summary: "Informasi pengajuan surat keterangan usaha bagi pelaku UMKM untuk akses perbankan atau izin usaha.",
      description:
        "Surat Keterangan Usaha (SKU) membantu pelaku usaha mikro dan kecil di desa dalam melengkapi syarat pengajuan KUR atau perizinan NIB. Dokumen resmi diterbitkan setelah verifikasi lokasi/usaha oleh perangkat desa.",
      procedure:
        "1. Mengisi data usaha pada form pengajuan awal.\n2. Melampirkan foto lokasi/kegiatan usaha.\n3. Verifikasi lapangan atau berkas oleh petugas desa.\n4. Pengambilan SKU resmi berstempel desa.",
      estimatedTime: "1 - 2 Hari Kerja",
      fee: "Gratis",
      requirements: [
        { title: "Fotokopi KTP-el Pemilik Usaha", description: "1 lembar", isRequired: true, displayOrder: 1 },
        { title: "Fotokopi Kartu Keluarga", description: "1 lembar", isRequired: true, displayOrder: 2 },
        { title: "Surat Pengantar RT/RW", description: "Keterangan jenis dan alamat usaha", isRequired: true, displayOrder: 3 },
        { title: "Foto Tempat/Produk Usaha", description: "Untuk verifikasi awal petugas", isRequired: false, displayOrder: 4 },
      ],
    },
    {
      title: "Surat Pengantar Lainnya",
      slug: "surat-pengantar-lainnya",
      category: "Administrasi",
      summary: "Informasi pengurusan surat keterangan tidak mampu, surat keterangan kelahiran, atau pengantar SKCK.",
      description:
        "Layanan informasi administrasi umum lainnya yang memerlukan pengantar atau verifikasi dari Pemerintah Desa sebelum diproses ke tingkat kecamatan atau instansi terkait.",
      procedure:
        "1. Pilih jenis keperluan pada formulir pengajuan awal.\n2. Siapkan KTP, KK, dan pengantar RT/RW.\n3. Konsultasikan berkas tambahan dengan petugas di Kantor Desa.\n4. Verifikasi dan penerbitan surat resmi oleh perangkat desa.",
      estimatedTime: "1 - 2 Hari Kerja",
      fee: "Gratis",
      requirements: [
        { title: "Fotokopi KTP-el & KK", description: "Masing-masing 1 lembar", isRequired: true, displayOrder: 1 },
        { title: "Surat Pengantar RT/RW", description: "Sesuai domisili pemohon", isRequired: true, displayOrder: 2 },
        { title: "Dokumen Pendukung Terkait", description: "Misal surat keterangan rumah sakit/instansi bila diperlukan", isRequired: false, displayOrder: 3 },
      ],
    },
  ];

  for (const s of services) {
    const existing = await prisma.publicService.findUnique({ where: { slug: s.slug } });
    if (!existing) {
      await prisma.publicService.create({
        data: {
          title: s.title,
          slug: s.slug,
          category: s.category,
          summary: s.summary,
          description: s.description,
          procedure: s.procedure,
          estimatedTime: s.estimatedTime,
          fee: s.fee,
          requirements: {
            create: s.requirements,
          },
        },
      });
    }
  }

  // 11.5 Location Categories
  const locCategories = [
    { code: "KANTOR_DESA", name: "Kantor Desa", color: "#176B45", icon: "Landmark" },
    { code: "BALAI_DESA", name: "Balai Desa", color: "#0D9488", icon: "Home" },
    { code: "SEKOLAH", name: "Sekolah", color: "#D97706", icon: "GraduationCap" },
    { code: "PUSKESMAS_POSYANDU", name: "Puskesmas / Posyandu", color: "#DC2626", icon: "HeartPulse" },
    { code: "MASJID_IBADAH", name: "Masjid / Tempat Ibadah", color: "#7C3AED", icon: "MoonStar" },
    { code: "UMKM", name: "UMKM", color: "#20A36A", icon: "Store" },
    { code: "WISATA", name: "Wisata", color: "#059669", icon: "Mountain" },
    { code: "LAPANGAN", name: "Lapangan", color: "#2563EB", icon: "Trophy" },
    { code: "FASILITAS_UMUM", name: "Fasilitas Umum", color: "#0284C7", icon: "Building2" },
    { code: "LOKASI_PENTING", name: "Tempat Penting Lainnya", color: "#E11D48", icon: "MapPin" },
  ];

  const locCatMap: Record<string, string> = {};
  for (const lc of locCategories) {
    const created = await prisma.locationCategory.upsert({
      where: { code: lc.code },
      update: { name: lc.name, color: lc.color, icon: lc.icon },
      create: lc,
    });
    locCatMap[lc.code] = created.id;
  }

  // 12. Village Locations (Map Markers)
  const existingLocations = await prisma.villageLocation.count();
  if (existingLocations === 0) {
    await prisma.villageLocation.createMany({
      data: [
        {
          name: "Kantor Desa Mulyo Agung",
          category: "KANTOR_DESA",
          description: "Lokasi kantor pemerintahan Desa Mulyo Agung (sesuaikan dengan lokasi resmi).",
          address: "Alamat kantor Desa Mulyo Agung",
          latitude: -6.914744,
          longitude: 107.717613,
        },
        {
          name: "Puskesmas Pembantu & Posyandu Melati",
          category: "FASILITAS_UMUM",
          description: "Fasilitas layanan kesehatan dasar masyarakat, imunisasi balita, dan cek kesehatan lansia.",
          address: "Jl. Melati No. 4, Dusun 01",
          latitude: -6.9158,
          longitude: 107.7198,
        },
        {
          name: "Sekolah Desa Mulyo Agung",
          category: "SEKOLAH",
          description: "Contoh fasilitas pendidikan. Sesuaikan dengan data resmi Desa Mulyo Agung.",
          address: "Jl. Pendidikan No. 8, Dusun 02",
          latitude: -6.9132,
          longitude: 107.7165,
        },
        {
          name: "Masjid Besar Al-Ikhlas",
          category: "TEMPAT_IBADAH",
          description: "Masjid jami desa dan pusat kegiatan keagamaan masyarakat.",
          address: "Pusat Desa Mulyo Agung",
          latitude: -6.9149,
          longitude: 107.7182,
        },
        {
          name: "Sentra Produk Lokal Mulyo Agung",
          category: "UMKM",
          description: "Contoh lokasi produk lokal. Sesuaikan dengan data resmi Desa Mulyo Agung.",
          address: "Dusun 02 Mekarsari RT 03/RW 02",
          latitude: -6.9125,
          longitude: 107.7155,
        },
        {
          name: "Lapangan Olahraga & Ruang Terbuka Desa",
          category: "LOKASI_PENTING",
          description: "Area kegiatan olahraga warga, upacara desa, dan bazar UMKM.",
          address: "Jl. Pemuda, Dusun 03",
          latitude: -6.9169,
          longitude: 107.7168,
        },
      ],
    });
  }

  // 13. Sample Complaints for Tracking
  const existingComplaints = await prisma.complaint.count();
  if (existingComplaints === 0) {
    await prisma.complaint.create({
      data: {
        ticketNumber: "DC-2026-0001",
        reporterName: "Bapak Hendra Wijaya",
        reporterPhone: "081234509876",
        title: "Lampu Penerangan Jalan Umum Mati di Pertigaan Dusun 02",
        description: "Sudah 3 hari dua unit lampu PJU di pertigaan jalan utama Dusun Mekarsari padam sehingga cukup gelap di malam hari.",
        locationText: "Pertigaan Jl. Mekarsari, Dusun 02",
        latitude: -6.9135,
        longitude: 107.7159,
        status: "DIPROSES",
        categoryId: catMap["infrastruktur"],
        updates: {
          create: [
            {
              status: "MENUNGGU",
              note: "Laporan demo berhasil diterima oleh portal Desa Mulyo Agung.",
            },
            {
              status: "DIPROSES",
              note: "Petugas teknis desa telah menjadwalkan pengecekan dan penggantian bohlam PJU.",
              updatedById: petugasUser.id,
            },
          ],
        },
      },
    });

    await prisma.complaint.create({
      data: {
        ticketNumber: "DC-2026-0002",
        reporterName: "Ibu Dewi Lestari",
        reporterPhone: "085712340987",
        title: "Saluran Drainase Tersumbat Sampah Ranting",
        description: "Saluran air di depan gang RT 04 RW 01 tersumbat ranting dan lumpur sehingga air meluap saat hujan deras.",
        locationText: "Gang Mawar RT 04/RW 01",
        latitude: -6.9151,
        longitude: 107.7185,
        status: "SELESAI",
        categoryId: catMap["kebersihan"],
        updates: {
          create: [
            {
              status: "MENUNGGU",
              note: "Laporan demo berhasil diterima oleh portal Desa Mulyo Agung.",
            },
            {
              status: "DIPROSES",
              note: "Tim kebersihan desa bersama ketua RT meninjau lokasi.",
              updatedById: petugasUser.id,
            },
            {
              status: "SELESAI",
              note: "Saluran drainase telah dibersihkan dan aliran air kembali lancar.",
              updatedById: adminUser.id,
            },
          ],
        },
      },
    });
  }

  // 14. Sample Activity Logs
  const existingLogs = await prisma.activityLog.count();
  if (existingLogs === 0) {
    await prisma.activityLog.createMany({
      data: [
        {
          action: "SYSTEM_INIT",
          entity: "VillageProfile",
          details: "Inisialisasi data awal Desa Mulyo Agung (Demo)",
          userId: adminUser.id,
        },
        {
          action: "UPDATE_COMPLAINT",
          entity: "Complaint",
          details: "Memperbarui status tiket DC-2026-0001 menjadi DIPROSES",
          userId: petugasUser.id,
        },
      ],
    });
  }

  // 15. Sample Village Agendas
  const existingAgendas = await prisma.villageAgenda.count();
  if (existingAgendas === 0) {
    await prisma.villageAgenda.createMany({
      data: [
        {
          title: "Musyawarah Perencanaan Pembangunan Desa (Musrenbangdes)",
          category: "Musyawarah",
          description: "Pembahasan prioritas pembangunan infrastruktur jalan lingkungan dan pemberdayaan ekonomi warga tahun anggaran berjalan.",
          location: "Balai Desa Mulyo Agung (lengkapi lokasi resmi)",
          eventDate: new Date("2026-12-05T09:00:00+07:00"),
          startTime: "09.00 WIB",
          endTime: "12.00 WIB",
        },
        {
          title: "Kerja Bakti Bersih Desa & Penanaman Pohon",
          category: "Gotong Royong",
          description: "Aksi bersih lingkungan bersama seluruh RT/RW, karang taruna, dan mahasiswa KKN di sepanjang jalur utama desa.",
          location: "Titik Kumpul Kantor Desa",
          eventDate: new Date("2026-12-08T07:00:00+07:00"),
          startTime: "07.00 WIB",
          endTime: "10.30 WIB",
        },
        {
          title: "Festival Budaya & Bazar Produk UMKM Desa",
          category: "Kebudayaan",
          description: "Pertunjukan seni tradisional angklung desa dirangkaikan dengan pameran kuliner dan kerajinan bambu lokal.",
          location: "Lapangan Olahraga Desa",
          eventDate: new Date("2026-12-14T15:30:00+07:00"),
          startTime: "15.30 WIB",
          endTime: "21.00 WIB",
        },
      ],
    });
  }

  // 16. Sample Village Gallery
  const existingGallery = await prisma.villageGalleryItem.count();
  if (existingGallery === 0) {
    await prisma.villageGalleryItem.createMany({
      data: [
        {
          title: "Panorama Pagi Persawahan Desa",
          category: "Alam",
          caption: "Hamparan sawah terasering yang menyatu dengan perbukitan hijau di pagi hari.",
          imageUrl: "/images/hero-village.jpg",
        },
        {
          title: "Contoh Demo: Proses Sangrai Produk Lokal Mulyo Agung",
          category: "UMKM",
          caption: "Biji kopi pilihan hasil panen petani lokal yang diolah menjadi produk unggulan desa.",
          imageUrl: "/images/umkm-kopi.jpg",
        },
        {
          title: "Sentra Kerajinan Anyaman Bambu",
          category: "Budaya",
          caption: "Karya tangan pengrajin bambu Dusun Harapan yang melestarikan kearifan lokal.",
          imageUrl: "/images/umkm-bambu.jpg",
        },
      ],
    });
  }

  // 17. Sample Village Timeline
  const existingTimeline = await prisma.villageTimelineItem.count();
  if (existingTimeline === 0) {
    await prisma.villageTimelineItem.createMany({
      data: [
        {
          year: "Contoh demo",
          title: "Contoh: Sejarah Desa Mulyo Agung",
          description: "Konten demo saja, bukan fakta sejarah. Ganti dengan riwayat yang telah diverifikasi melalui arsip dan narasumber resmi desa.",
          displayOrder: 1,
        },
        {
          year: "1995",
          title: "Pembangunan Balai Desa & Sarana Pendidikan",
          description: "Pembangunan gedung Balai Desa permanen, sekolah dasar, dan puskesmas pembantu untuk memperluas akses layanan dasar warga.",
          displayOrder: 2,
        },
        {
          year: "2018",
          title: "Kebangkitan Sentra UMKM & Wisata Desa",
          description: "Pembentukan kelompok sadar wisata (Pokdarwis) dan penguatan pelaku usaha kopi serta kerajinan anyaman bambu lokal.",
          displayOrder: 3,
        },
        {
          year: "2026",
          title: "Contoh: Transformasi Digital Desa Mulyo Agung",
          description: "Contoh konten demo. Sesuaikan dengan kegiatan dan dokumentasi resmi Desa Mulyo Agung.",
          displayOrder: 4,
        },
      ],
    });
  }

  // 18. Sample Hero Slides
  const existingHeroSlides = await prisma.heroSlide.count();
  if (existingHeroSlides === 0) {
    await prisma.heroSlide.createMany({
      data: [
        {
          title: "Panorama Persawahan & Perbukitan Desa",
          subtitle: "Hamparan sawah terasering hijau di pagi hari yang menjadi sumber penghidupan warga.",
          imageUrl: "/images/hero-village.jpg",
          focalPoint: "center",
          displayOrder: 1,
          isPrimary: true,
          isActive: true,
        },
        {
          title: "Kopi Lereng & Hasil Bumi Unggulan",
          subtitle: "Pengolahan kopi tradisional oleh kelompok tani dan pelaku UMKM lokal.",
          imageUrl: "/images/umkm-kopi.jpg",
          focalPoint: "center",
          displayOrder: 2,
          isPrimary: false,
          isActive: true,
        },
        {
          title: "Kriya Anyaman Bambu Warisan Budaya",
          subtitle: "Karya tangan pengrajin desa yang memadukan tradisi dan desain modern.",
          imageUrl: "/images/umkm-bambu.jpg",
          focalPoint: "center",
          displayOrder: 3,
          isPrimary: false,
          isActive: true,
        },
      ],
    });
  }

  // 19. Example history categories and stories
  const historyCategorySeeds = [
    {
      name: "Sejarah Desa",
      slug: "sejarah-desa",
      description: "Kategori contoh untuk memuat riwayat resmi Desa Mulyo Agung.",
      displayOrder: 1,
      isPublished: true,
      isDemoData: true,
    },
    {
      name: "Penemuan & Artefak",
      slug: "penemuan-artefak",
      description: "Kategori demo untuk dokumentasi temuan. Lengkapi dengan sumber dan bukti yang sudah diverifikasi.",
      displayOrder: 2,
      isPublished: true,
      isDemoData: true,
    },
  ];
  const historyCategoryIds: Record<string, string> = {};
  for (const category of historyCategorySeeds) {
    const saved = await prisma.historyCategory.upsert({
      where: { slug: category.slug },
      update: { description: category.description },
      create: category,
    });
    historyCategoryIds[category.slug] = saved.id;
  }

  const historyEntrySeeds = [
    {
      categorySlug: "sejarah-desa",
      title: "Contoh Demo: Jejak Sejarah Desa Mulyo Agung",
      slug: "contoh-sejarah-desa-mulyo-agung",
      year: "Contoh demo",
      imageUrl: "/images/hero-profil.jpg",
      description:
        `Konten ini adalah simulasi format cerita sejarah, bukan catatan resmi tentang peristiwa atau tahun tertentu di Desa Mulyo Agung. Lengkapi dengan arsip desa, dokumen, dan keterangan narasumber yang sudah diperiksa sebelum dipublikasikan sebagai fakta.

## Ikhtisar Sejarah
Bagian pembuka naskah final sebaiknya merangkum asal-usul desa, perubahan penting, dan kehidupan masyarakat. Pada data demo ini belum ada kronologi lokal yang terverifikasi, sehingga tidak dicantumkan tanggal atau nama tokoh yang berpotensi dianggap sebagai fakta.

## Asal-usul Nama dan Permukiman
Isi bagian ini dengan sumber yang menjelaskan asal-usul nama desa dan perkembangan permukiman. Catat siapa yang memberikan keterangan, kapan wawancara dilakukan, serta apakah ada dokumen tertulis yang mendukungnya. Jika terdapat beberapa versi cerita, tampilkan sebagai versi yang berbeda dan sebutkan sumber masing-masing.

## Perkembangan Pemerintahan Desa
Dokumentasikan perubahan administrasi dan periode kepemimpinan berdasarkan arsip resmi, seperti surat keputusan, berita acara, atau dokumen pemerintahan. Jangan mengisi nama pejabat maupun masa jabatan berdasarkan perkiraan. Halaman Perangkat Desa menyediakan arsip terpisah per periode untuk data yang sudah diverifikasi.

## Kehidupan Masyarakat dan Perubahan Wilayah
Cerita tentang kegiatan warga, budaya, mata pencaharian, fasilitas umum, dan perubahan lingkungan perlu disertai rentang waktu serta sumber. Foto lama dapat diberi keterangan lokasi, tanggal perkiraan, pemilik arsip, dan konteksnya. Pastikan izin publikasi foto dan identitas warga telah diperoleh.

## Dokumentasi Arsip
Dokumentasi yang dapat dilampirkan antara lain foto arsip, peta, berita acara, catatan wawancara, atau dokumen lain yang relevan. Simpan salinan sumber asli, beri judul dan tanggal, lalu tuliskan asal dokumen agar pembaca dapat menilai konteksnya. Gambar pada artikel demo ini hanya ilustrasi, bukan arsip sejarah desa.

## Status Verifikasi
Status naskah ini adalah simulasi dan belum diverifikasi. Sebelum menjadi sejarah resmi, setiap informasi perlu dicocokkan dengan arsip desa dan sumber yang dapat dipertanggungjawabkan. Catat pihak yang memeriksa serta tanggal pembaruan arsip.`,
      evidenceDescription:
        "Arsip dan sumber sejarah resmi belum dilampirkan pada data simulasi ini. Tambahkan dokumen atau keterangan narasumber setelah diverifikasi.",
      displayOrder: 1,
      isPublished: true,
      isDemoData: true,
    },
    {
      categorySlug: "penemuan-artefak",
      title: "Contoh Demo: Dokumentasi Penemuan",
      slug: "contoh-dokumentasi-penemuan-mulyo-agung",
      year: "Contoh demo",
      imageUrl: "/images/hero-village.jpg",
      description:
        `Konten ini adalah simulasi untuk memperlihatkan format arsip penemuan. Tidak ada artefak, lokasi, atau peristiwa nyata yang dinyatakan telah ditemukan. Ganti seluruh contoh dengan catatan lapangan dan sumber yang sudah diverifikasi sebelum diterbitkan sebagai informasi resmi.

## Ringkasan
Arsip penemuan yang baik memisahkan pengamatan awal, dokumentasi visual, hasil pemeriksaan, dan kesimpulan. Catat hanya hal yang benar-benar diamati atau didukung dokumen; dugaan harus diberi label sebagai dugaan.

## Latar dan Tujuan Pencatatan
Bagian ini seharusnya menjelaskan siapa yang pertama kali melaporkan temuan, bagaimana laporan diterima, serta alasan temuan perlu dicatat. Untuk data resmi, cantumkan nama narasumber dengan persetujuan yang sesuai dan rujuk nomor arsip atau berita acara jika tersedia. Pada contoh demo ini, informasi tersebut belum tersedia.

## Lokasi dan Waktu
Lokasi rinci, tanggal, dan kondisi lingkungan belum dicatat. Lengkapi lokasi dengan keterangan yang dapat ditinjau kembali, tanggal dokumentasi, dan pihak yang melakukan pencatatan. Hindari mempublikasikan titik lokasi sensitif apabila dapat mengganggu keselamatan warga atau kelestarian benda.

## Kondisi Temuan
Belum ada benda atau temuan tertentu yang diverifikasi untuk artikel simulasi ini. Jika data asli ditambahkan, catat bentuk, ukuran, bahan, kondisi saat ditemukan, dan konteks sekitarnya secara netral. Jangan membersihkan, memindahkan, atau menyimpulkan usia benda hanya dari tampilan foto.

## Dokumentasi Lapangan
Dokumentasi asli dapat memuat foto konteks lokasi, foto benda dari beberapa sisi, skala pembanding, serta catatan tanggal dan pengambil gambar. Simpan berkas asli dan keterangan pembuatnya. Gambar pada halaman demo ini hanya ilustrasi tampilan, bukan foto penemuan.

## Pemeriksaan dan Tindak Lanjut
Catat langkah pemeriksaan, pihak yang melakukan penilaian, tanggal, dan hasil tertulis jika ada. Jika belum ada ahli atau instansi berwenang yang memeriksa, nyatakan statusnya sebagai belum diverifikasi dan jangan menampilkan dugaan sebagai kesimpulan.

## Bukti Pendukung
Bukti resmi belum tersedia pada data demo ini. Tambahkan dokumen sumber, foto lapangan asli, atau berita acara hanya setelah keaslian, izin publikasi, dan keterangannya diperiksa. Setiap lampiran perlu diberi judul, tanggal, dan asal dokumen.

## Status Verifikasi
Status contoh: simulasi dan belum diverifikasi. Sebelum publikasi resmi, cocokkan isi dengan arsip desa, keterangan narasumber, serta dokumen pendukung. Catat siapa yang memeriksa dan kapan pemeriksaan dilakukan agar pembaruan arsip dapat ditelusuri.`,
      evidenceDescription:
        "Bukti resmi belum tersedia pada data simulasi. Lampirkan dokumen sumber atau foto temuan asli yang sudah diverifikasi sebelum menyatakan adanya penemuan.",
      displayOrder: 1,
      isPublished: true,
      isDemoData: true,
    },
    {
      categorySlug: "penemuan-artefak",
      title: "Contoh Demo: Katalog Fragmen Keramik",
      slug: "contoh-fragmen-keramik-mulyoagung",
      year: "Contoh demo",
      imageUrl: "/images/hero-profil.jpg",
      description:
        "Catatan simulasi untuk memperlihatkan cara mengarsipkan fragmen keramik. Ini bukan klaim bahwa fragmen tersebut pernah ditemukan di Mulyo Agung. Untuk data nyata, isi lokasi, tanggal, ukuran, kondisi, dokumentasi foto, dan hasil pemeriksaan berdasarkan catatan lapangan yang dapat diverifikasi.",
      evidenceDescription:
        "Tidak ada benda atau bukti nyata pada contoh ini. Lampirkan foto temuan asli dan sumber pemeriksaan setelah diverifikasi.",
      displayOrder: 2,
      isPublished: true,
      isDemoData: true,
    },
    {
      categorySlug: "penemuan-artefak",
      title: "Contoh Demo: Catatan Benda Logam",
      slug: "contoh-benda-logam-mulyoagung",
      year: "Contoh demo",
      imageUrl: "/images/hero-village.jpg",
      description:
        "Contoh simulasi arsip untuk sebuah benda logam yang belum teridentifikasi. Tidak ada benda nyata yang menjadi dasar tulisan ini. Catat bentuk dan bahan hanya setelah pemeriksaan; jangan menyimpulkan usia, fungsi, atau asal-usul dari foto saja.",
      evidenceDescription:
        "Bukti resmi belum tersedia. Catatan ini hanya mencontohkan kolom dokumentasi dan perlu diganti dengan temuan serta sumber yang sudah diverifikasi.",
      displayOrder: 3,
      isPublished: true,
      isDemoData: true,
    },
  ];

  for (const entry of historyEntrySeeds) {
    const { categorySlug, ...data } = entry;
    const categoryId = historyCategoryIds[categorySlug];
    if (!categoryId) {
      throw new Error(`Kategori sejarah seed tidak ditemukan: ${categorySlug}`);
    }
    const savedEntry = await prisma.historyEntry.upsert({
      where: { slug: data.slug },
      update: data.isDemoData
        ? {
            description: data.description,
            evidenceDescription: data.evidenceDescription,
          }
        : {},
      create: {
        ...data,
        categoryId,
        evidenceUrl: null,
      },
    });
    if (!savedEntry.imageUrl && data.imageUrl) {
      await prisma.historyEntry.update({
        where: { id: savedEntry.id },
        data: { imageUrl: data.imageUrl },
      });
    }
  }

  const demoOfficialDescription =
    "Data simulasi untuk demonstrasi. Ganti nama dan keterangan setelah dicocokkan dengan arsip resmi periode ini.";
  const demoEvidenceDescription =
    "Belum ada bukti resmi. Lampirkan SK pengangkatan atau dokumen desa yang sudah diverifikasi.";
  const officerTerms = [
    {
      slug: "demo-periode-2018-2024",
      periodLabel: "Periode Demo 2018–2024",
      startYear: 2018,
      endYear: 2024,
      description:
        "Contoh susunan perangkat untuk demonstrasi tampilan arsip tiap periode. Nama dan masa jabatan ini bukan data pejabat Desa Mulyo Agung yang terverifikasi.",
      isCurrent: false,
      isDemoData: true,
      displayOrder: 2,
      officials: [
        ["Budi Santoso", "Kepala Desa", true],
        ["Sri Wahyuni", "Sekretaris Desa", false],
        ["Bambang Wijaya", "Kasi Pemerintahan", false],
        ["Dewi Anggraini", "Kasi Kesejahteraan", false],
        ["Rina Kusuma", "Kasi Pelayanan", false],
        ["Fajar Hidayat", "Kaur Tata Usaha dan Umum", false],
        ["Nina Puspitasari", "Kaur Keuangan", false],
        ["Arif Setiawan", "Kaur Perencanaan", false],
        ["Joko Susanto", "Kepala Dusun I", false],
      ],
    },
    {
      slug: "demo-periode-2024-2030",
      periodLabel: "Periode Demo 2024–2030",
      startYear: 2024,
      endYear: 2030,
      description:
        "Contoh periode aktif untuk memperlihatkan profil kepala desa saat ini dan struktur perangkat. Seluruh nama adalah data simulasi, bukan informasi pejabat resmi.",
      isCurrent: true,
      isDemoData: true,
      displayOrder: 1,
      officials: [
        ["Ahmad Pratama", "Kepala Desa", true],
        ["Siti Rahmawati", "Sekretaris Desa", false],
        ["Bambang Wijaya", "Kasi Pemerintahan", false],
        ["Dewi Anggraini", "Kasi Kesejahteraan", false],
        ["Rina Kusuma", "Kasi Pelayanan", false],
        ["Fajar Hidayat", "Kaur Tata Usaha dan Umum", false],
        ["Nina Puspitasari", "Kaur Keuangan", false],
        ["Arif Setiawan", "Kaur Perencanaan", false],
        ["Maya Lestari", "Kepala Dusun I", false],
      ],
    },
  ] as const;
  for (const termSeed of officerTerms) {
    const { officials, ...termData } = termSeed;
    const term = await prisma.villageOfficerTerm.upsert({
      where: { slug: termData.slug },
      update: {},
      create: termData,
    });
    for (const [index, [name, position, isVillageHead]] of officials.entries()) {
      await prisma.villageOfficial.upsert({
        where: {
          termId_position: { termId: term.id, position },
        },
        update: {},
        create: {
          termId: term.id,
          name,
          position,
          description: demoOfficialDescription,
          evidenceDescription: demoEvidenceDescription,
          isVillageHead,
          displayOrder: index + 1,
        },
      });
    }
  }

  const demoHamletDescription =
    "Profil contoh untuk demonstrasi modul dusun. Seluruh nama, angka, lokasi, dan konten di halaman ini adalah data fiktif, bukan informasi faktual Desa Mulyo Agung. Ganti dengan data resmi yang telah diverifikasi.";
  const demoHamlet = await prisma.hamlet.upsert({
    where: { slug: "dusun-contoh-data-demo" },
    update: {
      description: demoHamletDescription,
      coverImageUrl: "/images/hero-profil.jpg",
      headName: "Nama Kepala Dusun (Contoh)",
      address: "Alamat ilustrasi; ganti dengan alamat resmi yang telah diverifikasi.",
      location: "Wilayah Contoh (data demo; bukan batas wilayah faktual)",
      areaHectares: 125.5,
      population: 1280,
      householdCount: 360,
      latitude: null,
      longitude: null,
      isPublished: true,
      isDemoData: true,
    },
    create: {
      name: "Dusun Contoh (Data Demo)",
      slug: "dusun-contoh-data-demo",
      description: demoHamletDescription,
      coverImageUrl: "/images/hero-profil.jpg",
      headName: "Nama Kepala Dusun (Contoh)",
      address: "Alamat ilustrasi; ganti dengan alamat resmi yang telah diverifikasi.",
      location: "Wilayah Contoh (data demo; bukan batas wilayah faktual)",
      areaHectares: 125.5,
      population: 1280,
      householdCount: 360,
      isPublished: true,
      isDemoData: true,
    },
  });

  const demoHamletStatistics = [
    { key: "male_population", label: "Penduduk laki-laki (contoh)", value: 650, unit: "jiwa", displayOrder: 1 },
    { key: "female_population", label: "Penduduk perempuan (contoh)", value: 630, unit: "jiwa", displayOrder: 2 },
    { key: "children", label: "Penduduk usia anak (contoh)", value: 300, unit: "jiwa", displayOrder: 3 },
    { key: "households", label: "Kepala keluarga (contoh)", value: 360, unit: "KK", displayOrder: 4 },
  ];
  for (const statistic of demoHamletStatistics) {
    await prisma.hamletStatistic.upsert({
      where: {
        hamletId_key: { hamletId: demoHamlet.id, key: statistic.key },
      },
      update: { ...statistic, isDemoData: true },
      create: { ...statistic, hamletId: demoHamlet.id, isDemoData: true },
    });
  }

  const demoHamletGallery = [
    {
      title: "Contoh suasana dusun (Data Demo)",
      caption: "Gambar ilustrasi untuk demo, bukan dokumentasi Dusun Mulyo Agung.",
      imageUrl: "/images/hero-village.jpg",
    },
    {
      title: "Contoh kegiatan warga (Data Demo)",
      caption: "Gambar ilustrasi untuk demo, bukan dokumentasi kegiatan faktual.",
      imageUrl: "/images/hero-berita.jpg",
    },
    {
      title: "Contoh potensi lokal (Data Demo)",
      caption: "Gambar ilustrasi untuk demo, bukan bukti potensi faktual dusun.",
      imageUrl: "/images/hero-potensi.jpg",
    },
  ];
  for (const photo of demoHamletGallery) {
    await prisma.hamletGalleryItem.upsert({
      where: {
        hamletId_title: { hamletId: demoHamlet.id, title: photo.title },
      },
      update: { ...photo, isPublished: false, isDemoData: true },
      create: {
        ...photo,
        hamletId: demoHamlet.id,
        isPublished: false,
        isDemoData: true,
      },
    });
  }

  await prisma.news.upsert({
    where: { slug: "contoh-berita-dusun-data-demo" },
    update: {
      title: "Contoh: Kegiatan Gotong Royong Dusun (Data Demo)",
      category: "Data Demo",
      excerpt: "Contoh berita untuk pratinjau modul dusun; bukan laporan kegiatan faktual.",
      content: "Ini adalah berita ilustrasi untuk pengujian. Ganti dengan laporan kegiatan yang benar-benar dilaksanakan dan telah diverifikasi sebelum ditayangkan sebagai informasi resmi.",
      imageUrl: "/images/hero-berita.jpg",
      isPublished: false,
      hamletId: demoHamlet.id,
    },
    create: {
      title: "Contoh: Kegiatan Gotong Royong Dusun (Data Demo)",
      slug: "contoh-berita-dusun-data-demo",
      category: "Data Demo",
      excerpt: "Contoh berita untuk pratinjau modul dusun; bukan laporan kegiatan faktual.",
      content: "Ini adalah berita ilustrasi untuk pengujian. Ganti dengan laporan kegiatan yang benar-benar dilaksanakan dan telah diverifikasi sebelum ditayangkan sebagai informasi resmi.",
      imageUrl: "/images/hero-berita.jpg",
      isPublished: false,
      hamletId: demoHamlet.id,
    },
  });

  await prisma.villagePotential.upsert({
    where: { slug: "contoh-potensi-dusun-data-demo" },
    update: {
      title: "Contoh: Kebun Produktif Warga (Data Demo)",
      category: "Data Demo",
      summary: "Ilustrasi potensi lokal untuk pratinjau; bukan hasil pendataan faktual.",
      description: "Contoh ini hanya menunjukkan bentuk informasi potensi dusun. Ganti dengan potensi, lokasi, dan dokumentasi yang sudah dikonfirmasi oleh pihak desa.",
      location: "Lokasi Contoh (bukan lokasi faktual)",
      imageUrl: "/images/hero-potensi.jpg",
      isPublished: false,
      hamletId: demoHamlet.id,
    },
    create: {
      title: "Contoh: Kebun Produktif Warga (Data Demo)",
      slug: "contoh-potensi-dusun-data-demo",
      category: "Data Demo",
      summary: "Ilustrasi potensi lokal untuk pratinjau; bukan hasil pendataan faktual.",
      description: "Contoh ini hanya menunjukkan bentuk informasi potensi dusun. Ganti dengan potensi, lokasi, dan dokumentasi yang sudah dikonfirmasi oleh pihak desa.",
      location: "Lokasi Contoh (bukan lokasi faktual)",
      imageUrl: "/images/hero-potensi.jpg",
      isPublished: false,
      hamletId: demoHamlet.id,
    },
  });

  const demoAgendaTitle = "Contoh: Kerja Bakti Lingkungan (Data Demo)";
  const existingDemoAgenda = await prisma.villageAgenda.findFirst({
    where: {
      title: { in: [demoAgendaTitle, "Contoh Kegiatan Dusun (Data Demo)"] },
      hamletId: demoHamlet.id,
    },
    select: { id: true },
  });
  const demoAgendaData = {
    title: demoAgendaTitle,
    category: "Data Demo",
    description: "Contoh agenda untuk pratinjau modul. Ini bukan kegiatan faktual dan tidak boleh dianggap sebagai jadwal resmi.",
    location: "Lokasi Contoh (bukan lokasi faktual)",
    eventDate: new Date("2099-01-01T00:00:00.000Z"),
    startTime: "08.00",
    endTime: "11.00",
    isPublished: false,
    hamletId: demoHamlet.id,
  };
  if (existingDemoAgenda) {
    await prisma.villageAgenda.update({
      where: { id: existingDemoAgenda.id },
      data: demoAgendaData,
    });
  } else {
    await prisma.villageAgenda.create({
      data: demoAgendaData,
    });
  }

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
