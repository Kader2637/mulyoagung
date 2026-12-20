import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import {
  hamletAgendaSchema,
  hamletGallerySchema,
  hamletStatisticSchema,
  newsSchema,
  potentialSchema,
} from "@/lib/validations";
import { slugify } from "@/lib/utils";

type RouteContext = { params: Promise<{ id: string }> };
type ContentResource = "statistics" | "gallery" | "news" | "potentials" | "agendas";

function isContentResource(value: unknown): value is ContentResource {
  return ["statistics", "gallery", "news", "potentials", "agendas"].includes(String(value));
}

export async function GET(_request: Request, { params }: RouteContext) {
  const session = await requireFeatureSession("hamlets");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const hamlet = await prisma.hamlet.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!hamlet) return NextResponse.json({ error: "Dusun tidak ditemukan" }, { status: 404 });

  const [statistics, gallery, news, potentials, agendas] = await Promise.all([
    prisma.hamletStatistic.findMany({ where: { hamletId: id }, orderBy: { displayOrder: "asc" } }),
    prisma.hamletGalleryItem.findMany({ where: { hamletId: id }, orderBy: { createdAt: "desc" } }),
    prisma.news.findMany({ where: { hamletId: id }, orderBy: { publishedAt: "desc" } }),
    prisma.villagePotential.findMany({ where: { hamletId: id }, orderBy: { createdAt: "desc" } }),
    prisma.villageAgenda.findMany({ where: { hamletId: id }, orderBy: { eventDate: "asc" } }),
  ]);
  return NextResponse.json({ statistics, gallery, news, potentials, agendas });
}

export async function POST(request: Request, { params }: RouteContext) {
  const session = await requireFeatureSession("hamlets");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const hamlet = await prisma.hamlet.findUnique({ where: { id }, select: { id: true } });
  if (!hamlet) return NextResponse.json({ error: "Dusun tidak ditemukan" }, { status: 404 });

  const body: unknown = await request.json();
  if (typeof body !== "object" || body === null || !("resource" in body) || !isContentResource(body.resource)) {
    return NextResponse.json({ error: "Jenis konten tidak valid" }, { status: 400 });
  }

  switch (body.resource) {
    case "statistics": {
      const parsed = hamletStatisticSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Statistik tidak valid" }, { status: 400 });
      }
      const key = parsed.data.key || slugify(parsed.data.label) || "statistik";
      const duplicate = await prisma.hamletStatistic.findUnique({
        where: { hamletId_key: { hamletId: id, key } },
      });
      if (duplicate) return NextResponse.json({ error: "Kunci statistik sudah digunakan di dusun ini" }, { status: 409 });
      const statistic = await prisma.hamletStatistic.create({ data: { ...parsed.data, key, hamletId: id } });
      return NextResponse.json({ statistic }, { status: 201 });
    }
    case "gallery": {
      const parsed = hamletGallerySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data galeri tidak valid" }, { status: 400 });
      }
      const galleryItem = await prisma.hamletGalleryItem.create({
        data: { ...parsed.data, hamletId: id, caption: parsed.data.caption || null },
      });
      return NextResponse.json({ galleryItem }, { status: 201 });
    }
    case "news": {
      const parsed = newsSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data berita tidak valid" }, { status: 400 });
      }
      const slug = `${slugify(parsed.data.title) || "berita"}-${Date.now().toString().slice(-6)}`;
      const news = await prisma.news.create({
        data: { ...parsed.data, slug, hamletId: id, authorId: session.userId, imageUrl: parsed.data.imageUrl || null },
      });
      return NextResponse.json({ news }, { status: 201 });
    }
    case "potentials": {
      const parsed = potentialSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data potensi tidak valid" }, { status: 400 });
      }
      const slug = `${slugify(parsed.data.title) || "potensi"}-${Date.now().toString().slice(-6)}`;
      const potential = await prisma.villagePotential.create({
        data: {
          ...parsed.data,
          slug,
          hamletId: id,
          location: parsed.data.location || null,
          imageUrl: parsed.data.imageUrl || null,
        },
      });
      return NextResponse.json({ potential }, { status: 201 });
    }
    case "agendas": {
      const parsed = hamletAgendaSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data kegiatan tidak valid" }, { status: 400 });
      }
      const agenda = await prisma.villageAgenda.create({
        data: {
          ...parsed.data,
          hamletId: id,
          eventDate: new Date(`${parsed.data.eventDate}T00:00:00.000Z`),
          endTime: parsed.data.endTime || null,
        },
      });
      return NextResponse.json({ agenda }, { status: 201 });
    }
  }
}
