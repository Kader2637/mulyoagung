"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  GeoJSON,
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  Compass,
  ExternalLink,
  GitCommitHorizontal,
  Info,
  Layers,
  List,
  Loader2,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  Route,
  Ruler,
  Search,
  X,
} from "lucide-react";
import { createCategoryPinIcon, getCategoryMeta } from "./map-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SafeImage } from "@/components/ui/safe-image";

export interface MapLocationItem {
  id: string;
  name: string;
  category: string;
  description?: string | null;
  address?: string | null;
  photoUrl?: string | null;
  operatingHours?: string | null;
  latitude: number;
  longitude: number;
  isActive?: boolean;
}

export interface MapBoundaryItem {
  id: string;
  name: string;
  type: string;
  geojson: unknown;
  strokeColor: string;
  fillColor: string;
  fillOpacity: number;
  isOfficial: boolean;
}

interface OsmRoadSegment {
  id: number;
  highway: string;
  name?: string;
  positions: [number, number][];
}

function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2).replace(".", ",")} km`;
}

function getRoadStyle(highway: string) {
  if (["primary", "trunk", "secondary"].includes(highway)) {
    return { color: "#1E293B", weight: 4.5, opacity: 0.85 };
  }
  if (["tertiary", "unclassified", "residential", "living_street"].includes(highway)) {
    return { color: "#334155", weight: 3, opacity: 0.78 };
  }
  return { color: "#475569", weight: 2, opacity: 0.65, dashArray: "4 4" };
}

function LocationPickerHandler({
  onSelect,
}: {
  onSelect?: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      if (onSelect) {
        onSelect(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

function MapController({
  selectedLocation,
  boundaries,
  defaultCenter,
  defaultZoom,
  resetSignal,
  zoomAction,
}: {
  selectedLocation: MapLocationItem | null;
  boundaries: MapBoundaryItem[];
  defaultCenter: [number, number];
  defaultZoom: number;
  resetSignal: number;
  zoomAction: { type: "in" | "out"; seq: number } | null;
}) {
  const map = useMap();
  const fittedRef = useRef(false);

  useEffect(() => {
    const t1 = setTimeout(() => map.invalidateSize(), 120);
    const t2 = setTimeout(() => map.invalidateSize(), 420);
    const container = map.getContainer();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => map.invalidateSize())
        : null;
    if (ro && container) ro.observe(container);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      ro?.disconnect();
    };
  }, [map]);

  useEffect(() => {
    if (fittedRef.current || boundaries.length === 0) return;
    try {
      const group = L.featureGroup(
        boundaries.map((b) => L.geoJSON(b.geojson as GeoJSON.GeoJsonObject))
      );
      const bounds = group.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [28, 28], maxZoom: 16 });
        fittedRef.current = true;
      }
    } catch {
      // Ignore invalid bounds
    }
  }, [boundaries, map]);

  useEffect(() => {
    if (selectedLocation) {
      map.flyTo([selectedLocation.latitude, selectedLocation.longitude], 17, {
        duration: 0.65,
      });
    }
  }, [selectedLocation, map]);

  useEffect(() => {
    if (resetSignal > 0) {
      map.flyTo(defaultCenter, defaultZoom, { duration: 0.6 });
    }
  }, [resetSignal, defaultCenter, defaultZoom, map]);

  useEffect(() => {
    if (!zoomAction) return;
    if (zoomAction.type === "in") map.zoomIn();
    else map.zoomOut();
  }, [zoomAction, map]);

  return null;
}

export interface VillageMapProps {
  locations: MapLocationItem[];
  boundaries?: MapBoundaryItem[];
  center?: [number, number];
  zoom?: number;
  height?: string;
  selectable?: boolean;
  selectedCoords?: [number, number] | null;
  onSelectCoords?: (lat: number, lng: number) => void;
  showPanel?: boolean;
}

export function VillageMap({
  locations,
  boundaries = [],
  center = [-6.914744, 107.717613],
  zoom = 15,
  height = "520px",
  selectable = false,
  selectedCoords = null,
  onSelectCoords,
  showPanel = true,
}: VillageMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("ALL");
  const [selectedLoc, setSelectedLoc] = useState<MapLocationItem | null>(null);

  // Layer toggles (all 5 layers independently controllable)
  const [showBoundaries, setShowBoundaries] = useState(true);
  const [showRoads, setShowRoads] = useState(true);
  const [showMarkers, setShowMarkers] = useState(true);
  const [showDistanceLine, setShowDistanceLine] = useState(true);
  const [showRouteLine, setShowRouteLine] = useState(true);
  const [showLegend, setShowLegend] = useState(false);

  // OSM Roads
  const [osmRoads, setOsmRoads] = useState<OsmRoadSegment[]>([]);
  const [roadsStatus, setRoadsStatus] = useState<
    "idle" | "loading" | "ok" | "unavailable"
  >(selectable ? "idle" : "loading");
  const [roadsRetrySeq, setRoadsRetrySeq] = useState(0);

  // Distance & Connection measurement
  const [measureMode, setMeasureMode] = useState(false);
  const [pointA, setPointA] = useState<MapLocationItem | null>(null);
  const [pointB, setPointB] = useState<MapLocationItem | null>(null);
  const [osrmRoute, setOsrmRoute] = useState<{
    coordinates: [number, number][];
    distanceMeters: number;
    durationSeconds: number;
  } | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // UI state
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [zoomAction, setZoomAction] = useState<{
    type: "in" | "out";
    seq: number;
  } | null>(null);

  const centerLat = center[0];
  const centerLng = center[1];

  // Fetch real OSM roads once around village center via server-side cached API
  useEffect(() => {
    if (selectable) return;
    const controller = new AbortController();
    fetch(`/api/map/roads?lat=${centerLat}&lng=${centerLng}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.status === "ok" && Array.isArray(data.roads)) {
          setOsmRoads(data.roads);
          setRoadsStatus("ok");
        } else {
          setRoadsStatus("unavailable");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setRoadsStatus("unavailable");
        }
      });

    return () => controller.abort();
  }, [selectable, centerLat, centerLng, roadsRetrySeq]);

  const straightDistanceMeters = useMemo(() => {
    if (!pointA || !pointB) return null;
    return haversineMeters(
      pointA.latitude,
      pointA.longitude,
      pointB.latitude,
      pointB.longitude
    );
  }, [pointA, pointB]);

  async function fetchRoadRoute() {
    if (!pointA || !pointB) return;
    setLoadingRoute(true);
    setRouteError(null);
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${pointA.longitude},${pointA.latitude};${pointB.longitude},${pointB.latitude}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      if (!res.ok) {
        setRouteError("Layanan rute OSRM sedang tidak tersedia.");
        return;
      }
      const data = await res.json();
      const route = data.routes?.[0];
      if (route?.geometry?.coordinates) {
        const coords = route.geometry.coordinates.map(
          ([lng, lat]: [number, number]) => [lat, lng] as [number, number]
        );
        setOsrmRoute({
          coordinates: coords,
          distanceMeters: route.distance,
          durationSeconds: route.duration,
        });
        setShowRouteLine(true);
      } else {
        setRouteError("Rute jalan tidak ditemukan di antara kedua titik.");
      }
    } catch {
      setRouteError("Gagal terhubung ke layanan rute jalan (OSRM).");
    } finally {
      setLoadingRoute(false);
    }
  }

  function handleLocationPick(loc: MapLocationItem) {
    if (measureMode) {
      setOsrmRoute(null);
      if (!pointA || (pointA && pointB)) {
        setPointA(loc);
        setPointB(null);
      } else if (loc.id !== pointA.id) {
        setPointB(loc);
      }
      setSelectedLoc(loc);
      return;
    }
    setSelectedLoc(loc);
    setMobileSheetOpen(true);
  }

  const availableCategories = useMemo(() => {
    const map = new Map<string, number>();
    for (const loc of locations) {
      map.set(loc.category, (map.get(loc.category) || 0) + 1);
    }
    return Array.from(map.entries()).map(([code, count]) => ({
      ...getCategoryMeta(code),
      count,
    }));
  }, [locations]);

  const filteredLocations = useMemo(() => {
    const q = search.toLowerCase().trim();
    return locations.filter((loc) => {
      const matchCat =
        activeFilter === "ALL" || loc.category === activeFilter;
      const matchQuery =
        !q ||
        loc.name.toLowerCase().includes(q) ||
        (loc.address && loc.address.toLowerCase().includes(q)) ||
        (loc.description && loc.description.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [locations, activeFilter, search]);

  function toggleFullscreen() {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  }

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  if (selectable) {
    return (
      <div
        style={{ height }}
        className="w-full overflow-hidden rounded-2xl border border-[#E6ECE7] shadow-sm"
      >
        <MapContainer
          center={selectedCoords ?? center}
          zoom={zoom}
          scrollWheelZoom={false}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationPickerHandler onSelect={onSelectCoords} />
          {selectedCoords && (
            <Marker
              position={selectedCoords}
              icon={createCategoryPinIcon("KANTOR_DESA", true)}
            >
              <Tooltip direction="top" offset={[0, -18]}>
                <span className="text-xs font-medium">
                  {selectedCoords[0].toFixed(5)}, {selectedCoords[1].toFixed(5)}
                </span>
              </Tooltip>
            </Marker>
          )}
        </MapContainer>
      </div>
    );
  }

  const villageBoundaries = boundaries.filter((b) => b.type !== "JALAN");
  const dbRoadLayers = boundaries.filter((b) => b.type === "JALAN");

  const distanceSummaryBox = (pointA || measureMode) && (
    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2.5 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold text-amber-900 inline-flex items-center gap-1.5">
          <Ruler className="h-3.5 w-3.5" />
          Pengukur Jarak & Koneksi Lokasi
        </span>
        <button
          type="button"
          onClick={() => {
            setMeasureMode(false);
            setPointA(null);
            setPointB(null);
            setOsrmRoute(null);
          }}
          className="text-amber-800 hover:text-amber-950 font-medium cursor-pointer"
        >
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2">
        <select
          aria-label="Pilih Titik Awal"
          value={pointA?.id || ""}
          onChange={(e) => {
            const found = locations.find((l) => l.id === e.target.value) || null;
            setPointA(found);
            setOsrmRoute(null);
          }}
          className="h-8 w-full rounded-lg border border-amber-200 bg-white px-2.5 text-xs text-[#1B2921]"
        >
          <option value="">-- Pilih Titik Awal (atau klik marker) --</option>
          {locations.map((l) => (
            <option key={`a-${l.id}`} value={l.id}>
              A: {l.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Pilih Titik Tujuan"
          value={pointB?.id || ""}
          onChange={(e) => {
            const found = locations.find((l) => l.id === e.target.value) || null;
            setPointB(found);
            setOsrmRoute(null);
          }}
          className="h-8 w-full rounded-lg border border-amber-200 bg-white px-2.5 text-xs text-[#1B2921]"
        >
          <option value="">-- Pilih Titik Tujuan (atau klik marker) --</option>
          {locations
            .filter((l) => l.id !== pointA?.id)
            .map((l) => (
              <option key={`b-${l.id}`} value={l.id}>
                B: {l.name}
              </option>
            ))}
        </select>
      </div>
      {pointA && pointB && straightDistanceMeters !== null && (
        <div className="space-y-2">
          <div className="text-amber-950 space-y-0.5">
            <p>
              <span className="font-semibold">Dari:</span> {pointA.name}
            </p>
            <p>
              <span className="font-semibold">Ke:</span> {pointB.name}
            </p>
          </div>
          <div className="rounded-lg bg-white border border-amber-200 p-2.5 space-y-1">
            <p className="font-semibold text-[#1B2921]">
              Jarak Garis Lurus: {formatDistance(straightDistanceMeters)}
            </p>
            <p className="text-[11px] text-[#7B887F]">
              *Jarak langsung antar titik koordinat (bukan jarak tempuh jalan).
            </p>
            {osrmRoute && (
              <p className="font-semibold text-sky-700 pt-1 border-t border-[#E6ECE7]">
                Rute Jalan (OSRM): {formatDistance(osrmRoute.distanceMeters)} (
                {Math.max(1, Math.round(osrmRoute.durationSeconds / 60))} menit)
              </p>
            )}
            {routeError && (
              <p className="text-[11px] font-medium text-red-600 pt-1 border-t border-[#E6ECE7]">
                {routeError}
              </p>
            )}
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={fetchRoadRoute}
            disabled={loadingRoute}
            className="w-full h-8 text-xs"
          >
            {loadingRoute ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Route className="h-3.5 w-3.5" />
            )}
            Tampilkan Rute Jalan (OSRM)
          </Button>
        </div>
      )}
    </div>
  );

  const detailCard = selectedLoc && (
    <motion.div
      key={selectedLoc.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2 }}
      className="space-y-4"
    >
      <div className="flex items-start justify-between gap-2">
        <Badge
          style={{
            backgroundColor: `${getCategoryMeta(selectedLoc.category).color}15`,
            color: getCategoryMeta(selectedLoc.category).color,
            borderColor: `${getCategoryMeta(selectedLoc.category).color}30`,
          }}
        >
          {getCategoryMeta(selectedLoc.category).label}
        </Badge>
        <button
          type="button"
          onClick={() => setSelectedLoc(null)}
          className="rounded-lg p-1 text-[#7B887F] hover:bg-[#F8FAF7] hover:text-[#1B2921] cursor-pointer"
          aria-label="Tutup detail lokasi"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {selectedLoc.photoUrl && (
        <div className="overflow-hidden rounded-xl border border-[#E6ECE7] aspect-[16/9]">
          <SafeImage
            src={selectedLoc.photoUrl}
            alt={selectedLoc.name}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div>
        <h3 className="text-lg font-bold text-[#1B2921] leading-snug">
          {selectedLoc.name}
        </h3>
        {selectedLoc.address && (
          <p className="mt-1 text-xs text-[#7B887F] flex items-start gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#176B45] shrink-0 mt-0.5" />
            <span>{selectedLoc.address}</span>
          </p>
        )}
      </div>

      {selectedLoc.description && (
        <p className="text-sm leading-relaxed text-[#1B2921]/85">
          {selectedLoc.description}
        </p>
      )}

      <div className="space-y-2 rounded-xl border border-[#E6ECE7] bg-[#F8FAF7] p-3 text-xs">
        {selectedLoc.operatingHours && (
          <div className="flex items-center gap-2 text-[#1B2921]">
            <Clock className="h-3.5 w-3.5 text-[#176B45]" />
            <span>Jam Operasional: {selectedLoc.operatingHours}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-[#7B887F] font-mono">
          <Compass className="h-3.5 w-3.5 text-[#176B45]" />
          <span>
            {selectedLoc.latitude.toFixed(6)}, {selectedLoc.longitude.toFixed(6)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2">
        <Button
          type="button"
          variant="soft"
          size="sm"
          onClick={() => {
            setMeasureMode(true);
            setPointA(selectedLoc);
            setPointB(null);
            setOsrmRoute(null);
            setSelectedLoc(null);
          }}
          className="w-full"
        >
          <Ruler className="h-4 w-4" />
          Ukur Jarak dari Lokasi Ini
        </Button>

        <Button asChild className="w-full" size="default">
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${selectedLoc.latitude},${selectedLoc.longitude}`}
            target="_blank"
            rel="noreferrer"
          >
            <Navigation className="h-4 w-4" />
            Petunjuk Arah (Google Maps)
            <ExternalLink className="h-3.5 w-3.5 ml-auto opacity-80" />
          </a>
        </Button>
      </div>
    </motion.div>
  );

  return (
    <div ref={containerRef} className="space-y-3 bg-[#F8FAF7] rounded-3xl">
      {villageBoundaries.length === 0 && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900">
          <Info className="h-4 w-4 text-amber-700 shrink-0" />
          <span>
            Data batas wilayah (GeoJSON) resmi desa belum tersedia. Perangkat
            desa dapat mengunggah file GeoJSON melalui{" "}
            <strong>Dashboard Admin → Peta Lokasi</strong>.
          </span>
        </div>
      )}

      <div
        className={`grid grid-cols-1 gap-4 ${
          showPanel ? "lg:grid-cols-12" : ""
        }`}
      >
        {/* Map Canvas */}
        <div
          className={`relative overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white shadow-sm ${
            showPanel ? "lg:col-span-8" : ""
          }`}
          style={{ height: isFullscreen ? "100vh" : height }}
        >
          <MapContainer
            center={center}
            zoom={zoom}
            zoomControl={false}
            scrollWheelZoom={false}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <MapController
              selectedLocation={selectedLoc}
              boundaries={villageBoundaries}
              defaultCenter={center}
              defaultZoom={zoom}
              resetSignal={resetSignal}
              zoomAction={zoomAction}
            />

            {/* GeoJSON Village / Hamlet Boundaries */}
            {showBoundaries &&
              villageBoundaries.map((b) => (
                <GeoJSON
                  key={`${b.id}-${b.strokeColor}-${b.fillColor}`}
                  data={b.geojson as GeoJSON.GeoJsonObject}
                  style={{
                    color: b.strokeColor || "#176B45",
                    weight: b.type === "DUSUN" ? 1.8 : 2.5,
                    opacity: 0.9,
                    fillColor: b.fillColor || "#20A36A",
                    fillOpacity:
                      b.type === "SUNGAI" ? 0 : b.fillOpacity ?? 0.14,
                    dashArray: b.type === "DUSUN" ? "6 4" : undefined,
                  }}
                  onEachFeature={(_feature, layer) => {
                    const labelPrefix = b.isOfficial
                      ? "Batas Resmi"
                      : "Layer Wilayah";
                    const html = `<div style="font-size:12px;"><strong>${b.name}</strong><br/><span style="color:#7B887F;font-size:10px;">${labelPrefix} (${b.type})</span></div>`;
                    (layer as L.Layer).bindTooltip(html, { sticky: true });
                    (layer as L.Layer).bindPopup(html);
                    (layer as L.Path).on({
                      mouseover: (e) => {
                        e.target.setStyle({ weight: 4, fillOpacity: 0.28 });
                      },
                      mouseout: (e) => {
                        e.target.setStyle({
                          weight: b.type === "DUSUN" ? 1.8 : 2.5,
                          fillOpacity: b.type === "SUNGAI" ? 0 : b.fillOpacity ?? 0.14,
                        });
                      },
                    });
                  }}
                />
              ))}

            {/* Village Roads (DB GeoJSON + OSM Overpass) */}
            {showRoads &&
              dbRoadLayers.map((b) => (
                <GeoJSON
                  key={`road-db-${b.id}`}
                  data={b.geojson as GeoJSON.GeoJsonObject}
                  style={{
                    color: b.strokeColor || "#334155",
                    weight: 3,
                    opacity: 0.85,
                  }}
                />
              ))}

            {showRoads &&
              osmRoads.map((road) => (
                <Polyline
                  key={`osm-road-${road.id}`}
                  positions={road.positions}
                  pathOptions={getRoadStyle(road.highway)}
                >
                  {road.name && (
                    <Tooltip sticky>
                      <span className="text-xs font-medium">{road.name}</span>
                    </Tooltip>
                  )}
                </Polyline>
              ))}

            {/* Straight-line Distance Connection */}
            {showDistanceLine && pointA && pointB && (
              <Polyline
                positions={[
                  [pointA.latitude, pointA.longitude],
                  [pointB.latitude, pointB.longitude],
                ]}
                pathOptions={{
                  color: "#EA580C",
                  weight: 4,
                  dashArray: "8 6",
                  opacity: 0.95,
                }}
              />
            )}

            {/* OSRM Road Route */}
            {showRouteLine && osrmRoute && (
              <Polyline
                positions={osrmRoute.coordinates}
                pathOptions={{
                  color: "#0284C7",
                  weight: 5,
                  opacity: 0.92,
                }}
              />
            )}

            {/* Location Markers */}
            {showMarkers &&
              filteredLocations.map((loc) => {
                const isSelected =
                  selectedLoc?.id === loc.id ||
                  pointA?.id === loc.id ||
                  pointB?.id === loc.id;
                const meta = getCategoryMeta(loc.category);
                return (
                  <Marker
                    key={loc.id}
                    position={[loc.latitude, loc.longitude]}
                    icon={createCategoryPinIcon(loc.category, isSelected)}
                    eventHandlers={{
                      click: () => handleLocationPick(loc),
                    }}
                  >
                    <Tooltip
                      direction="top"
                      offset={[0, -18]}
                      opacity={1}
                      interactive
                    >
                      <div className="min-w-[180px] max-w-[230px] p-1 space-y-1.5">
                        {loc.photoUrl && (
                          <div className="overflow-hidden rounded-lg h-20 w-full bg-[#EAF5EF]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={loc.photoUrl}
                              alt={loc.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <span
                          className="inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold text-white"
                          style={{ backgroundColor: meta.color }}
                        >
                          {meta.label}
                        </span>
                        <p className="font-bold text-xs text-[#1B2921] whitespace-normal leading-snug">
                          {loc.name}
                        </p>
                        {loc.address && (
                          <p className="text-[11px] text-[#7B887F] whitespace-normal line-clamp-2">
                            {loc.address}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            handleLocationPick(loc);
                          }}
                          className="w-full rounded-lg bg-[#EAF5EF] px-2.5 py-2 text-left text-[10px] font-semibold text-[#176B45] hover:bg-[#DCEFE2]"
                        >
                          {measureMode
                            ? "Pilih titik ukur →"
                            : "Lihat detail & rute →"}
                        </button>
                      </div>
                    </Tooltip>
                  </Marker>
                );
              })}
          </MapContainer>

          {/* Top-Right Interactive Controls */}
          <div className="absolute top-3 right-3 z-[400] flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() =>
                setZoomAction((prev) => ({
                  type: "in",
                  seq: (prev?.seq || 0) + 1,
                }))
              }
              title="Perbesar"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6ECE7] bg-white/95 text-[#1B2921] shadow-sm hover:bg-[#EAF5EF] hover:text-[#176B45] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setZoomAction((prev) => ({
                  type: "out",
                  seq: (prev?.seq || 0) + 1,
                }))
              }
              title="Perkecil"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6ECE7] bg-white/95 text-[#1B2921] shadow-sm hover:bg-[#EAF5EF] hover:text-[#176B45] cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedLoc(null);
                setResetSignal((n) => n + 1);
              }}
              title="Reset posisi peta"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6ECE7] bg-white/95 text-[#1B2921] shadow-sm hover:bg-[#EAF5EF] hover:text-[#176B45] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6ECE7] bg-white/95 text-[#1B2921] shadow-sm hover:bg-[#EAF5EF] hover:text-[#176B45] cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Top-Left Layer & Distance Toggles */}
          <div className="absolute top-3 left-3 right-14 z-[400] flex flex-wrap gap-1.5">
            {villageBoundaries.length > 0 && (
              <button
                type="button"
                onClick={() => setShowBoundaries(!showBoundaries)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors cursor-pointer ${
                  showBoundaries
                    ? "border-[#176B45] bg-[#176B45] text-white"
                    : "border-[#E6ECE7] bg-white/95 text-[#1B2921]"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Batas Wilayah
              </button>
            )}
            {roadsStatus === "unavailable" && dbRoadLayers.length === 0 ? (
              <button
                type="button"
                onClick={() => {
                  setRoadsStatus("loading");
                  setRoadsRetrySeq((n) => n + 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 shadow-sm hover:bg-amber-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Jalan Desa (Coba Lagi)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowRoads(!showRoads)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors cursor-pointer ${
                  showRoads
                    ? "border-[#176B45] bg-white/95 text-[#176B45]"
                    : "border-[#E6ECE7] bg-white/95 text-[#7B887F]"
                }`}
              >
                <Route className="h-3.5 w-3.5" />
                {roadsStatus === "loading" && dbRoadLayers.length === 0
                  ? "Jalan Desa (Memuat...)"
                  : `Jalan Desa (${osmRoads.length + dbRoadLayers.length})`}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowMarkers(!showMarkers)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors cursor-pointer ${
                showMarkers
                  ? "border-[#176B45] bg-white/95 text-[#176B45]"
                  : "border-[#E6ECE7] bg-white/95 text-[#7B887F]"
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              Marker ({filteredLocations.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setMeasureMode(!measureMode);
                if (!measureMode) setSelectedLoc(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors cursor-pointer ${
                measureMode
                  ? "border-amber-600 bg-amber-600 text-white"
                  : "border-[#E6ECE7] bg-white/95 text-[#1B2921] hover:bg-[#EAF5EF]"
              }`}
            >
              <Ruler className="h-3.5 w-3.5" />
              {measureMode ? "Mode Ukur Aktif" : "Hitung Jarak"}
            </button>
            {pointA && pointB && (
              <button
                type="button"
                onClick={() => setShowDistanceLine(!showDistanceLine)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors cursor-pointer ${
                  showDistanceLine
                    ? "border-orange-500 bg-orange-50 text-orange-800"
                    : "border-[#E6ECE7] bg-white/95 text-[#7B887F]"
                }`}
              >
                <GitCommitHorizontal className="h-3.5 w-3.5" />
                Garis Jarak
              </button>
            )}
            {osrmRoute && (
              <button
                type="button"
                onClick={() => setShowRouteLine(!showRouteLine)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors cursor-pointer ${
                  showRouteLine
                    ? "border-sky-600 bg-sky-50 text-sky-800"
                    : "border-[#E6ECE7] bg-white/95 text-[#7B887F]"
                }`}
              >
                <Navigation className="h-3.5 w-3.5" />
                Rute Jalan
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowLegend(!showLegend)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6ECE7] bg-white/95 px-3 py-1.5 text-xs font-medium text-[#1B2921] shadow-sm hover:bg-[#EAF5EF] cursor-pointer"
            >
              <Info className="h-3.5 w-3.5 text-[#176B45]" />
              Legenda
            </button>
          </div>

          {/* Legend Popover */}
          <AnimatePresence>
            {showLegend && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className="absolute bottom-14 lg:bottom-3 left-3 z-[400] max-w-xs rounded-2xl border border-[#E6ECE7] bg-white/95 backdrop-blur-md p-3.5 shadow-lg space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1B2921]">
                    Legenda Peta Desa
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowLegend(false)}
                    className="text-[#7B887F] hover:text-[#1B2921] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {availableCategories.map((cat) => (
                    <div
                      key={cat.code}
                      className="flex items-center gap-1.5 text-[11px] text-[#1B2921]"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="truncate">{cat.label}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-[#E6ECE7] pt-2 space-y-1 text-[11px] text-[#7B887F]">
                  <div className="flex items-center gap-2">
                    <span className="h-0.5 w-5 bg-[#176B45]" />
                    <span>Batas Wilayah (GeoJSON)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-0.5 w-5 bg-[#334155]" />
                    <span>Jaringan Jalan (OSM)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-0.5 w-5 border-t-2 border-dashed border-amber-600" />
                    <span>Garis Jarak Langsung</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-0.5 w-5 bg-sky-600" />
                    <span>Rute Jalan (OSRM)</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile Bottom Sheet Trigger */}
          {showPanel && (
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="lg:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-[400] inline-flex items-center gap-2 rounded-full bg-[#176B45] px-4 py-2 text-xs font-semibold text-white shadow-lg"
            >
              <List className="h-4 w-4" />
              Daftar & Detail Lokasi ({filteredLocations.length})
            </button>
          )}
        </div>

        {/* Desktop Side Panel */}
        {showPanel && (
          <div
            className="hidden lg:flex lg:col-span-4 flex-col rounded-2xl border border-[#E6ECE7] bg-white p-4 overflow-hidden space-y-3"
            style={{ height: isFullscreen ? "100vh" : height }}
          >
            {distanceSummaryBox}

            {selectedLoc ? (
              <div className="overflow-y-auto pr-1 flex-1">
                <AnimatePresence mode="wait">{detailCard}</AnimatePresence>
              </div>
            ) : (
              <div className="flex flex-col flex-1 min-h-0 space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B887F]" />
                  <Input
                    placeholder="Cari tempat atau alamat..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 h-10 text-xs"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveFilter("ALL")}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                      activeFilter === "ALL"
                        ? "bg-[#176B45] text-white"
                        : "bg-[#F8FAF7] text-[#1B2921] border border-[#E6ECE7]"
                    }`}
                  >
                    Semua ({locations.length})
                  </button>
                  {availableCategories.map((cat) => (
                    <button
                      key={cat.code}
                      type="button"
                      onClick={() => setActiveFilter(cat.code)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                        activeFilter === cat.code
                          ? "bg-[#176B45] text-white"
                          : "bg-[#F8FAF7] text-[#1B2921] border border-[#E6ECE7]"
                      }`}
                    >
                      {cat.label} ({cat.count})
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {filteredLocations.length === 0 ? (
                    <p className="text-xs text-[#7B887F] text-center py-8">
                      Tidak ada lokasi yang cocok.
                    </p>
                  ) : (
                    filteredLocations.map((loc) => {
                      const meta = getCategoryMeta(loc.category);
                      const isPicked =
                        pointA?.id === loc.id || pointB?.id === loc.id;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => handleLocationPick(loc)}
                          className={`w-full text-left rounded-xl border p-3 transition-all cursor-pointer ${
                            isPicked
                              ? "border-amber-400 bg-amber-50/70"
                              : "border-[#E6ECE7] bg-[#F8FAF7]/70 hover:border-[#176B45]/40 hover:bg-[#EAF5EF]/50"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full shrink-0"
                                style={{ backgroundColor: meta.color }}
                              />
                              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#7B887F]">
                                {meta.label}
                              </span>
                            </div>
                            {pointA?.id === loc.id && (
                              <Badge variant="warning" className="text-[10px] px-2 py-0">
                                Titik A
                              </Badge>
                            )}
                            {pointB?.id === loc.id && (
                              <Badge variant="info" className="text-[10px] px-2 py-0">
                                Titik B
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm font-semibold text-[#1B2921] line-clamp-1">
                            {loc.name}
                          </p>
                          {loc.address && (
                            <p className="text-xs text-[#7B887F] line-clamp-1 mt-0.5">
                              {loc.address}
                            </p>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Bottom Sheet */}
      <AnimatePresence>
        {showPanel && mobileSheetOpen && (
          <div className="lg:hidden fixed inset-0 z-[500] flex items-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSheetOpen(false)}
              className="fixed inset-0 bg-black/40"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="relative z-10 w-full max-h-[78vh] rounded-t-3xl bg-white p-5 shadow-2xl flex flex-col space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#E6ECE7] pb-3">
                <span className="text-sm font-bold text-[#1B2921]">
                  {selectedLoc ? "Detail Lokasi" : "Daftar Lokasi Desa"}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  className="rounded-lg p-1 text-[#7B887F]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="overflow-y-auto flex-1 space-y-3">
                {distanceSummaryBox}
                {selectedLoc ? (
                  detailCard
                ) : (
                  <>
                    <Input
                      placeholder="Cari tempat..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="h-10 text-xs"
                    />
                    <div className="space-y-2">
                      {filteredLocations.map((loc) => (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => handleLocationPick(loc)}
                          className="w-full text-left rounded-xl border border-[#E6ECE7] p-3"
                        >
                          <p className="text-[10px] font-semibold text-[#176B45]">
                            {getCategoryMeta(loc.category).label}
                          </p>
                          <p className="text-sm font-semibold text-[#1B2921]">
                            {loc.name}
                          </p>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
