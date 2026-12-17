import type { PrismaClient } from "@prisma/client";

const demoProducts = [
  {
    id: "demo-umkm-kopi-arabika-honey",
    umkmSlug: "kopi-lereng-sukamaju",
    name: "Arabika Honey 250 g",
    description:
      "Kopi arabika pilihan dengan proses honey, dikemas 250 gram untuk seduhan di rumah.",
    price: 65000,
    imageUrl: "/images/umkm-kopi.jpg",
  },
  {
    id: "demo-umkm-kopi-robusta-sangrai",
    umkmSlug: "kopi-lereng-sukamaju",
    name: "Robusta Sangrai 250 g",
    description:
      "Biji robusta pilihan yang disangrai untuk menghasilkan seduhan pekat dan beraroma.",
    price: 45000,
    imageUrl: "/images/umkm-kopi.jpg",
  },
  {
    id: "demo-umkm-kopi-tubruk",
    umkmSlug: "kopi-lereng-sukamaju",
    name: "Kopi Tubruk Kemasan",
    description:
      "Kopi bubuk lokal siap seduh, praktis disajikan sebagai kopi tubruk.",
    price: 25000,
    imageUrl: "/images/umkm-kopi.jpg",
  },
  {
    id: "demo-umkm-anyaman-besek",
    umkmSlug: "anyaman-bambu-karya-mandiri",
    name: "Besek Bambu",
    description:
      "Wadah anyaman bambu untuk kemasan makanan, bingkisan, atau kebutuhan acara.",
    price: 15000,
    imageUrl: "/images/umkm-bambu.jpg",
  },
  {
    id: "demo-umkm-anyaman-tudung-saji",
    umkmSlug: "anyaman-bambu-karya-mandiri",
    name: "Tudung Saji Bambu",
    description:
      "Tudung saji anyaman bambu untuk menutup dan menyajikan hidangan di rumah.",
    price: 65000,
    imageUrl: "/images/umkm-bambu.jpg",
  },
  {
    id: "demo-umkm-anyaman-lampu",
    umkmSlug: "anyaman-bambu-karya-mandiri",
    name: "Lampu Gantung Bambu",
    description:
      "Lampu dekoratif dengan kap anyaman bambu untuk memberi aksen alami pada ruangan.",
    price: 150000,
    imageUrl: "/images/umkm-bambu.jpg",
  },
  {
    id: "demo-umkm-kue-klepon",
    umkmSlug: "dapur-kue-ibu-sari",
    name: "Klepon Gula Aren",
    description:
      "Klepon berisi gula aren dengan taburan kelapa parut, dibuat segar untuk camilan.",
    price: 3000,
    imageUrl: "/images/umkm-kue.jpg",
  },
  {
    id: "demo-umkm-kue-lumpur",
    umkmSlug: "dapur-kue-ibu-sari",
    name: "Kue Lumpur",
    description:
      "Kue basah bertekstur lembut dengan rasa manis, cocok untuk suguhan dan teman minum teh.",
    price: 5000,
    imageUrl: "/images/umkm-kue.jpg",
  },
  {
    id: "demo-umkm-kue-risoles",
    umkmSlug: "dapur-kue-ibu-sari",
    name: "Risoles Mayo",
    description:
      "Risoles gurih dengan isian mayones, siap menjadi camilan untuk keluarga atau acara.",
    price: 5000,
    imageUrl: "/images/umkm-kue.jpg",
  },
  {
    id: "demo-umkm-kue-snack-box",
    umkmSlug: "dapur-kue-ibu-sari",
    name: "Paket Snack Box",
    description:
      "Paket jajanan pasar untuk rapat dan acara keluarga; pilihan isi dapat dikonfirmasi ke penjual.",
    price: 35000,
    imageUrl: "/images/umkm-kue.jpg",
  },
  {
    id: "demo-umkm-batik-kain-tulis",
    umkmSlug: "batik-tulis-sekar-desa",
    name: "Kain Batik Tulis 2 Meter",
    description:
      "Kain batik tulis bermotif flora untuk bahan pakaian atau koleksi.",
    price: 450000,
    imageUrl: "/images/umkm-batik.jpg",
  },
  {
    id: "demo-umkm-batik-kemeja",
    umkmSlug: "batik-tulis-sekar-desa",
    name: "Kemeja Batik",
    description:
      "Kemeja bermotif batik untuk kegiatan formal maupun acara keluarga.",
    price: 250000,
    imageUrl: "/images/umkm-batik.jpg",
  },
  {
    id: "demo-umkm-batik-selendang",
    umkmSlug: "batik-tulis-sekar-desa",
    name: "Selendang Ecoprint",
    description:
      "Selendang bermotif daun dengan teknik ecoprint sebagai aksesori sehari-hari.",
    price: 120000,
    imageUrl: "/images/umkm-batik.jpg",
  },
] as const;

export async function seedDemoUmkmProducts(prisma: PrismaClient) {
  const slugs = [...new Set(demoProducts.map((product) => product.umkmSlug))];
  const businesses = await prisma.umkm.findMany({
    where: { slug: { in: slugs } },
    select: { id: true, slug: true },
  });
  const businessIds = new Map(businesses.map((business) => [business.slug, business.id]));
  const missingSlugs = slugs.filter((slug) => !businessIds.has(slug));
  if (missingSlugs.length) {
    throw new Error(`Missing UMKM records for demo products: ${missingSlugs.join(", ")}`);
  }

  const result = await prisma.umkmProduct.createMany({
    data: demoProducts.map(({ umkmSlug, ...product }) => {
      const umkmId = businessIds.get(umkmSlug);
      if (!umkmId) throw new Error(`Missing UMKM record: ${umkmSlug}`);
      return { ...product, umkmId, isAvailable: true };
    }),
    skipDuplicates: true,
  });
  return result.count;
}
