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
import type { z } from "zod";

type RouteContext = { params: Promise<{ id: string; contentId: string }> };
type ContentResource = "statistics" | "gallery" | "news" | "potentials" | "agendas";

function isContentResource(value: string | null): value is ContentResource {
  return ["statistics", "gallery", "news", "potentials", "agendas"].includes(value || "");
}

async function findContent(resource: ContentResource, id: string, contentId: string) {
  switch (resource) {
    case "statistics":
      return prisma.hamletStatistic.findFirst({ where: { id: contentId, hamletId: id } });
    case "gallery":
      return prisma.hamletGalleryItem.findFirst({ where: { id: contentId, hamletId: id } });
    case "news":
      return prisma.news.findFirst({ where: { id: contentId, hamletId: id } });
    case "potentials":
      return prisma.villagePotential.findFirst({ where: { id: contentId, hamletId: id } });
    case "agendas":
      return prisma.villageAgenda.findFirst({ where: { id: contentId, hamletId: id } });
  }
}

type UpdatePayload =
  | { resource: "statistics"; data: z.infer<typeof hamletStatisticSchema> }
  | { resource: "gallery"; data: z.infer<typeof hamletGallerySchema> }
  | { resource: "news"; data: z.infer<typeof newsSchema> }
  | { resource: "potentials"; data: z.infer<typeof potentialSchema> }
  | { resource: "agendas"; data: z.infer<typeof hamletAgendaSchema> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await requireFeatureSession("hamlets");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, contentId } = await params;
  const body: unknown = await request.json();
  if (typeof body !== "object" || body === null || !("resource" in body) || typeof body.resource !== "string" || !isContentResource(body.resource)) {
    return NextResponse.json({ error: "Jenis konten tidak valid" }, { status: 400 });
  }
  const resource = body.resource;
  const current = await findContent(resource, id, contentId);
  if (!current) return NextResponse.json({ error: "Konten dusun tidak ditemukan" }, { status: 404 });

  let payload: UpdatePayload;
  switch (resource) {
    case "statistics": {
      const parsed = hamletStatisticSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Statistik tidak valid" }, { status: 400 });
      const key = parsed.data.key || slugify(parsed.data.label) || "statistik";
      const duplicate = await prisma.hamletStatistic.findFirst({
        where: { hamletId: id, key, id: { not: contentId } },
      });
      if (duplicate) return NextResponse.json({ error: "Kunci statistik sudah digunakan di dusun ini" }, { status: 409 });
      payload = { resource, data: { ...parsed.data, key } };
      break;
    }
    case "gallery": {
      const parsed = hamletGallerySchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data galeri tidak valid" }, { status: 400 });
      payload = { resource, data: parsed.data };
      break;
    }
    case "news": {
      const parsed = newsSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data berita tidak valid" }, { status: 400 });
      payload = { resource, data: parsed.data };
      break;
    }
    case "potentials": {
      const parsed = potentialSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data potensi tidak valid" }, { status: 400 });
      payload = { resource, data: parsed.data };
      break;
    }
    case "agendas": {
      const parsed = hamletAgendaSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data kegiatan tidak valid" }, { status: 400 });
      payload = { resource, data: parsed.data };
      break;
    }
  }

  let updated;
  switch (payload.resource) {
    case "statistics":
      updated = await prisma.hamletStatistic.update({ where: { id: contentId }, data: { ...payload.data, isDemoData: false } });
      break;
    case "gallery":
      updated = await prisma.hamletGalleryItem.update({ where: { id: contentId }, data: { ...payload.data, caption: payload.data.caption || null, isDemoData: false } });
      break;
    case "news":
      updated = await prisma.news.update({ where: { id: contentId }, data: { ...payload.data, imageUrl: payload.data.imageUrl || null } });
      break;
    case "potentials":
      updated = await prisma.villagePotential.update({
        where: { id: contentId },
        data: { ...payload.data, location: payload.data.location || null, imageUrl: payload.data.imageUrl || null },
      });
      break;
    case "agendas":
      updated = await prisma.villageAgenda.update({
        where: { id: contentId },
        data: {
          ...payload.data,
          eventDate: new Date(`${payload.data.eventDate}T00:00:00.000Z`),
          endTime: payload.data.endTime || null,
        },
      });
      break;
  }
  await prisma.activityLog.create({
    data: {
      action: "UPDATE_HAMLET_CONTENT",
      entity: payload.resource,
      entityId: contentId,
      details: `Memperbarui ${payload.resource} pada dusun ${id}`,
      userId: session.userId,
    },
  });
  return NextResponse.json({ item: updated });
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const session = await requireFeatureSession("hamlets");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, contentId } = await params;
  const resource = new URL(request.url).searchParams.get("resource");
  if (!isContentResource(resource)) return NextResponse.json({ error: "Jenis konten tidak valid" }, { status: 400 });
  const current = await findContent(resource, id, contentId);
  if (!current) return NextResponse.json({ error: "Konten dusun tidak ditemukan" }, { status: 404 });

  switch (resource) {
    case "statistics":
      await prisma.hamletStatistic.delete({ where: { id: contentId } });
      break;
    case "gallery":
      await prisma.hamletGalleryItem.delete({ where: { id: contentId } });
      break;
    case "news":
      await prisma.news.delete({ where: { id: contentId } });
      break;
    case "potentials":
      await prisma.villagePotential.delete({ where: { id: contentId } });
      break;
    case "agendas":
      await prisma.villageAgenda.delete({ where: { id: contentId } });
      break;
  }
  await prisma.activityLog.create({
    data: {
      action: "DELETE_HAMLET_CONTENT",
      entity: resource,
      entityId: contentId,
      details: `Menghapus ${resource} dari dusun ${id}`,
      userId: session.userId,
    },
  });
  return NextResponse.json({ success: true });
}
