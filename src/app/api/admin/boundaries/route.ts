import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { boundarySchema } from "@/lib/validations";
import type { Prisma } from "@prisma/client";

function isValidGeoJson(obj: unknown): boolean {
  if (!obj || typeof obj !== "object") return false;
  const g = obj as Record<string, unknown>;
  const validTypes = [
    "FeatureCollection",
    "Feature",
    "Polygon",
    "MultiPolygon",
    "LineString",
    "MultiLineString",
  ];
  return typeof g.type === "string" && validTypes.includes(g.type);
}

export async function GET() {
  const session = await requireFeatureSession("map");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const boundaries = await prisma.villageBoundary.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ boundaries });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("map");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = boundarySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data batas wilayah tidak valid" },
      { status: 400 }
    );
  }

  if (!isValidGeoJson(parsed.data.geojson)) {
    return NextResponse.json(
      {
        error:
          "Format GeoJSON tidak valid. Pastikan bertipe FeatureCollection, Feature, Polygon, atau LineString.",
      },
      { status: 400 }
    );
  }

  const created = await prisma.villageBoundary.create({
    data: {
      name: parsed.data.name,
      type: parsed.data.type,
      geojson: parsed.data.geojson as Prisma.InputJsonValue,
      strokeColor: parsed.data.strokeColor,
      fillColor: parsed.data.fillColor,
      fillOpacity: parsed.data.fillOpacity,
      isOfficial: parsed.data.isOfficial,
      isActive: parsed.data.isActive,
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "CREATE_BOUNDARY",
      entity: "VillageBoundary",
      entityId: created.id,
      details: `Mengunggah layer GeoJSON: ${created.name} (${created.type})`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ boundary: created }, { status: 201 });
}
