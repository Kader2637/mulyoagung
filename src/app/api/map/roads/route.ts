import { NextResponse } from "next/server";

interface RoadSegment {
  id: number;
  highway: string;
  name?: string;
  positions: [number, number][];
}

const roadCache = new Map<
  string,
  { roads: RoadSegment[]; expiresAt: number }
>();

const OVERPASS_ENDPOINTS = [
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat") || "");
  const lng = parseFloat(searchParams.get("lng") || "");

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return NextResponse.json(
      { roads: [], status: "error", error: "Koordinat tidak valid" },
      { status: 400 }
    );
  }

  const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cached = roadCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return NextResponse.json({
      roads: cached.roads,
      status: "ok",
      cached: true,
    });
  }

  const query = `[out:json][timeout:10];way["highway"~"primary|secondary|tertiary|residential|unclassified|service|living_street"](around:1200,${lat},${lng});out geom;`;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "User-Agent": "DesaConnect/1.0 (https://desaconnect.id)",
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) continue;
      const data = await res.json();
      if (!Array.isArray(data?.elements)) continue;

      const roads: RoadSegment[] = [];
      for (const el of data.elements) {
        if (el.type === "way" && Array.isArray(el.geometry)) {
          const positions = el.geometry
            .filter(
              (pt: { lat?: number; lon?: number }) =>
                typeof pt.lat === "number" && typeof pt.lon === "number"
            )
            .map((pt: { lat: number; lon: number }) => [pt.lat, pt.lon] as [number, number]);
          if (positions.length >= 2) {
            roads.push({
              id: el.id,
              highway: el.tags?.highway || "residential",
              name: el.tags?.name,
              positions,
            });
          }
        }
      }

      roadCache.set(cacheKey, {
        roads,
        expiresAt: Date.now() + 60 * 60 * 1000,
      });

      return NextResponse.json({ roads, status: "ok" });
    } catch {
      // Try next Overpass mirror
    }
  }

  return NextResponse.json(
    {
      roads: [],
      status: "unavailable",
      error: "Layanan Overpass OpenStreetMap sedang tidak dapat dijangkau.",
    },
    { status: 200 }
  );
}
