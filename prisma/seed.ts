import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding DesaConnect database...");

  // 1. Roles
  const adminRole = await prisma.role.upsert({
    where: { code: "ADMIN_DESA" },
    update: {},
    create: {
      code: "ADMIN_DESA",
      name: "Admin Desa",
      description: "Mengelola seluruh konten, pengguna, pengaduan, UMKM, layanan, peta, dan statistik desa.",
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

  // 2. Users
  const adminPass = await bcrypt.hash("AdminDesa2026!", 12);
  const petugasPass = await bcrypt.hash("PetugasDesa2026!", 12);
  const wargaPass = await bcrypt.hash("WargaDesa2026!", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@desaconnect.id" },
    update: {},
    create: {
      name: "Budi Santoso (Admin Desa)",
      email: "admin@desaconnect.id",
      phone: "081234567890",
      passwordHash: adminPass,
      roleId: adminRole.id,
    },
  });

  const petugasUser = await prisma.user.upsert({
    where: { email: "petugas@desaconnect.id" },
    update: {},
    create: {
      name: "Siti Rahmawati (Petugas Pelayanan)",
      email: "petugas@desaconnect.id",
      phone: "081298765432",
      passwordHash: petugasPass,
      roleId: petugasRole.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "warga@desaconnect.id" },
    update: {},
    create: {
      name: "Andi Pratama",
      email: "warga@desaconnect.id",
      phone: "085612345678",
      passwordHash: wargaPass,
      roleId: masyarakatRole.id,
    },
  });

  // 3. Village Profile (Demo)
  const existingProfile = await prisma.villageProfile.findFirst();
  if (!existingProfile) {
    await prisma.villageProfile.create({
      data: {
        villageName: "Desa Sukamaju",
        district: "Kecamatan Cibiru",
        regency: "Kabupaten Bandung",
        province: "Jawa Barat",
        tagline: "Membangun Desa, Menghubungkan Masyarakat.",
        description:
          "Desa Sukamaju merupakan desa mandiri yang mengedepankan transparansi informasi publik, pelayanan masyarakat berbasis digital, serta pemberdayaan ekonomi kreatif dan UMKM lokal.",
        vision:
          "Terwujudnya Desa Sukamaju yang maju, transparan, berdaya saing, dan sejahtera berbasis gotong royong serta teknologi informasi.",
        mission:
          "1. Meningkatkan kualitas pelayanan publik yang cepat, mudah, dan akuntabel.\n2. Mendorong digitalisasi administrasi dan keterbukaan informasi desa.\n3. Mengembangkan potensi pertanian, wisata, dan UMKM lokal.\n4. Memperkuat partisipasi masyarakat dalam pembangunan desa.",
        history:
          "Desa Sukamaju berdiri sejak tahun 1948 sebagai wilayah agraris yang subur di lereng perbukitan. Melalui semangat gotong royong dan kolaborasi generasi muda bersama mahasiswa KKN Sistem Informasi, Desa Sukamaju kini bertransformasi menjadi desa digital percontohan.",
        address: "Jl. Raya Desa Sukamaju No. 12, Kec. Cibiru, Kab. Bandung 40614",
        email: "kontak@desasukamaju.id",
        phone: "(022) 7801-234",
        whatsapp: "6281234567890",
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
      name: "Kopi Lereng Sukamaju",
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

  // 8. News
  const newsItems = [
    {
      title: "Peluncuran Platform Digital DesaConnect Bersama Mahasiswa KKN",
      slug: "peluncuran-platform-digital-desaconnect",
      category: "Berita Desa",
      excerpt: "Pemerintah desa bersama mahasiswa KKN Sistem Informasi resmi meluncurkan DesaConnect sebagai portal terpadu informasi, pengaduan, dan promosi UMKM.",
      content:
        "Pemerintah Desa Sukamaju resmi meluncurkan portal digital DesaConnect sebagai wujud komitmen keterbukaan informasi dan modernisasi pelayanan publik.\n\nMelalui platform ini, masyarakat dapat mengakses informasi persyaratan administrasi surat menyurat, menyampaikan laporan pengaduan dengan sistem pelacakan tiket secara real-time, serta mempromosikan produk UMKM lokal agar menjangkau pasar yang lebih luas.\n\nKepala Desa menyampaikan bahwa digitalisasi ini tidak menggantikan interaksi tatap muka di balai desa, melainkan mempermudah warga dalam mempersiapkan berkas sebelum datang ke kantor desa.",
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
        "Dalam rangka meningkatkan daya saing produk lokal, Pemerintah Desa mengadakan pelatihan pemasaran digital bagi pelaku UMKM.\n\nPeserta dibekali teknik pengambilan foto produk menggunakan ponsel, penulisan deskripsi usaha yang menarik, serta pencatatan katalog pada Direktori UMKM DesaConnect.",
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
        "Diberitahukan kepada seluruh warga bahwa pelayanan tatap muka di Kantor Desa tutup pada hari libur nasional dan kembali beroperasi normal pada hari kerja berikutnya pukul 08.00 - 15.00 WIB. Pengajuan informasi awal dan pengaduan tetap dapat dikirim melalui DesaConnect.",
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
        "Bagi warga yang memiliki usaha mikro, kecil, maupun menengah dan belum terdaftar di direktori DesaConnect, silakan menghubungi kantor desa atau petugas pelayanan dengan membawa foto produk usaha.",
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
          name: "Kantor Kepala Desa Sukamaju",
          category: "KANTOR_DESA",
          description: "Pusat pemerintahan dan pelayanan administrasi publik Desa Sukamaju.",
          address: "Jl. Raya Desa Sukamaju No. 12",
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
          name: "SDN 01 Sukamaju",
          category: "SEKOLAH",
          description: "Sekolah Dasar Negeri utama di lingkungan Desa Sukamaju.",
          address: "Jl. Pendidikan No. 8, Dusun 02",
          latitude: -6.9132,
          longitude: 107.7165,
        },
        {
          name: "Masjid Besar Al-Ikhlas",
          category: "TEMPAT_IBADAH",
          description: "Masjid jami desa dan pusat kegiatan keagamaan masyarakat.",
          address: "Alun-Alun Desa Sukamaju",
          latitude: -6.9149,
          longitude: 107.7182,
        },
        {
          name: "Sentra Kopi Lereng Sukamaju",
          category: "UMKM",
          description: "Gerai dan rumah produksi kopi lokal unggulan Desa Sukamaju.",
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
              note: "Laporan berhasil diterima oleh sistem DesaConnect.",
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
              note: "Laporan berhasil diterima oleh sistem DesaConnect.",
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
          details: "Inisialisasi data awal DesaConnect (Demo)",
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
          location: "Aula Balai Desa Sukamaju",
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
          title: "Proses Sangrai Kopi Lereng Sukamaju",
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
          year: "1948",
          title: "Cikal Bakal Berdirinya Desa Sukamaju",
          description: "Wilayah agraris yang dirintis oleh para sesepuh desa dengan semangat gotong royong membuka lahan pertanian dan irigasi bersama.",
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
          title: "Transformasi Digital Bersama DesaConnect",
          description: "Kolaborasi pemerintah desa dan mahasiswa KKN Sistem Informasi menghadirkan portal layanan publik, peta interaktif, dan direktori UMKM.",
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
