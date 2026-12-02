"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Globe from "react-globe.gl";
import type { GlobeInstance } from "globe.gl";
import { Loader2 } from "lucide-react";
import type { Country, CountryFeature } from "@/types/country";
import { escapeHtml } from "@/lib/utils";

// Komponen ini selalu dimuat lewat next/dynamic (ssr: false) dari ExploreClient.

type Props = {
  countries: Country[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
};

type GeoCollection = {
  features: {
    type: "Feature";
    properties: Record<string, unknown>;
    geometry: { type: string; coordinates: unknown };
    bbox?: number[];
  }[];
};

/** Perbaikan kode ISO yang di Natural Earth bernilai -99. */
const ISO_OVERRIDES: Record<string, string> = {
  Norway: "NOR",
  France: "FRA",
  Kosovo: "UNK",
  "Northern Cyprus": "CYP",
  Somaliland: "SOL",
};

function resolveIso(properties: Record<string, unknown>) {
  const isoA3 = typeof properties.ISO_A3 === "string" ? properties.ISO_A3 : "";
  if (isoA3 && isoA3 !== "-99") return isoA3;

  const admin = typeof properties.ADMIN === "string" ? properties.ADMIN : "";
  if (admin && ISO_OVERRIDES[admin]) return ISO_OVERRIDES[admin];

  const adm0 = typeof properties.ADM0_A3 === "string" ? properties.ADM0_A3 : "";
  return adm0 && adm0 !== "-99" ? adm0 : undefined;
}

function useElementSize(ref: React.RefObject<HTMLDivElement>) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}

/**
 * Globe 3D interaktif. Poligon negara diambil dari GeoJSON lokal, dicocokkan
 * dengan data REST Countries lewat ISO alpha-3.
 */
export default function GlobeViewer({
  countries,
  selectedCode,
  onSelect,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<GlobeInstance | undefined>(undefined);
  const { width, height } = useElementSize(containerRef);

  const [features, setFeatures] = useState<CountryFeature[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [hoveredIso, setHoveredIso] = useState<string | null>(null);
  const [globeReady, setGlobeReady] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);

  const countryByCode = useMemo(
    () => new Map(countries.map((country) => [country.code, country])),
    [countries],
  );

  // Muat batas negara sekali saja.
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch("/data/countries.geojson", {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`GeoJSON ${res.status}`);
        const geo = (await res.json()) as GeoCollection;

        const mapped: CountryFeature[] = geo.features
          .map((feature) => {
            const iso3 = resolveIso(feature.properties);
            return {
              type: "Feature" as const,
              properties: {
                iso3,
                name:
                  (feature.properties.NAME as string | undefined) ??
                  (feature.properties.ADMIN as string | undefined) ??
                  "Tidak dikenal",
                admin: (feature.properties.ADMIN as string | undefined) ?? "",
              },
              geometry: feature.geometry,
              bbox: feature.bbox,
            };
          })
          .filter((feature) => Boolean(feature.properties.iso3));

        if (cancelled) return;
        setFeatures(mapped);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  // Konfigurasi kontrol kamera setelah globe siap.
  useEffect(() => {
    if (!globeReady) return;
    const controls = globeRef.current?.controls();
    if (!controls) return;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 140;
    controls.maxDistance = 480;
    controls.autoRotateSpeed = 0.35;
  }, [globeReady]);

  useEffect(() => {
    if (!globeReady) return;
    const controls = globeRef.current?.controls();
    if (controls) controls.autoRotate = autoRotate;
  }, [autoRotate, globeReady]);

  // Berhenti berputar saat disentuh, lanjut lagi setelah 8 detik diam.
  useEffect(() => {
    if (!globeReady) return;
    const element = containerRef.current;
    if (!element) return;
    let resumeTimer: number | undefined;

    const pause = (event: Event) => {
      // Jangan hentikan rotasi saat pengguna menekan tombol kontrol.
      if (
        event.target instanceof Element &&
        event.target.closest("button")
      ) {
        return;
      }
      window.clearTimeout(resumeTimer);
      setAutoRotate(false);
    };
    const resumeSoon = () => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => setAutoRotate(true), 8000);
    };
    const onPointerDown = (event: Event) => pause(event);
    const onPointerUp = () => resumeSoon();
    const onWheel = (event: Event) => {
      pause(event);
      resumeSoon();
    };

    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointerup", onPointerUp);
    element.addEventListener("pointercancel", onPointerUp);
    element.addEventListener("wheel", onWheel, { passive: true });

    return () => {
      window.clearTimeout(resumeTimer);
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointerup", onPointerUp);
      element.removeEventListener("pointercancel", onPointerUp);
      element.removeEventListener("wheel", onWheel);
    };
  }, [globeReady]);

  // Terbang ke negara terpilih (termasuk saat diambil dari URL).
  useEffect(() => {
    if (!globeReady || !selectedCode) return;
    const country = countryByCode.get(selectedCode);
    if (!country) return;
    globeRef.current?.pointOfView(
      {
        lat: country.latlng[0],
        lng: country.latlng[1],
        altitude: 1.85,
      },
      1200,
    );
  }, [countryByCode, globeReady, selectedCode]);

  const polygonAltitude = useCallback(
    (datum: object) => {
      const iso = (datum as CountryFeature).properties.iso3;
      if (iso && iso === hoveredIso) return 0.045;
      if (iso && iso === selectedCode) return 0.03;
      return 0.006;
    },
    [hoveredIso, selectedCode],
  );

  const polygonCapColor = useCallback(
    (datum: object) => {
      const iso = (datum as CountryFeature).properties.iso3;
      if (iso && iso === selectedCode) return "rgba(34, 211, 238, 0.82)";
      if (iso && iso === hoveredIso) return "rgba(255, 255, 255, 0.22)";
      return "rgba(255, 255, 255, 0.05)";
    },
    [hoveredIso, selectedCode],
  );

  const polygonSideColor = useCallback(
    (datum: object) => {
      const iso = (datum as CountryFeature).properties.iso3;
      if (iso && iso === selectedCode) return "rgba(8, 145, 178, 0.5)";
      return "rgba(255, 255, 255, 0.03)";
    },
    [selectedCode],
  );

  const polygonStrokeColor = useCallback(
    (datum: object) => {
      const iso = (datum as CountryFeature).properties.iso3;
      if (iso && iso === selectedCode) return "#22d3ee";
      if (iso && iso === hoveredIso) return "rgba(255, 255, 255, 0.5)";
      return "rgba(255, 255, 255, 0.16)";
    },
    [selectedCode, hoveredIso],
  );

  const polygonLabel = useCallback(
    (datum: object) => {
      const feature = datum as CountryFeature;
      const iso = feature.properties.iso3;
      const country = iso ? countryByCode.get(iso) : undefined;
      const name = country?.name.common ?? feature.properties.name;
      const flag = country?.flags.png;
      const meta = country
        ? `${escapeHtml(country.region)} · ${escapeHtml(country.subregion)}`
        : "Wilayah";

      return `
        <div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:12px;background:rgba(4,6,14,0.92);border:1px solid rgba(34,211,238,0.35);box-shadow:0 8px 24px rgba(0,0,0,0.5);font-family:system-ui,sans-serif;">
          ${
            flag
              ? `<img src="${flag}" alt="" style="width:32px;height:22px;object-fit:cover;border-radius:3px;border:1px solid rgba(255,255,255,0.25);" />`
              : ""
          }
          <div style="line-height:1.25;">
            <div style="color:#f8fafc;font-size:13px;font-weight:600;">${escapeHtml(name)}</div>
            <div style="color:#94a3b8;font-size:11px;">${meta}</div>
          </div>
        </div>`;
    },
    [countryByCode],
  );

  const handleHover = useCallback((datum: object | null) => {
    setHoveredIso(datum ? ((datum as CountryFeature).properties.iso3 ?? null) : null);
  }, []);

  const handleClick = useCallback(
    (datum: object) => {
      const iso = (datum as CountryFeature).properties.iso3;
      if (iso && countryByCode.has(iso)) onSelect(iso);
    },
    [countryByCode, onSelect],
  );

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full"
      role="application"
      aria-label="Globe bumi tiga dimensi. Seret untuk memutar. Gunakan pencarian atau daftar negara untuk memilih negara."
    >
      {width > 0 && height > 0 && (
        <Globe
          ref={globeRef}
          width={width}
          height={height}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl="/textures/earth-blue-marble.jpg"
          showAtmosphere
          atmosphereColor="#22d3ee"
          atmosphereAltitude={0.12}
          polygonsData={features}
          polygonGeoJsonGeometry="geometry"
          polygonAltitude={polygonAltitude}
          polygonCapColor={polygonCapColor}
          polygonSideColor={polygonSideColor}
          polygonStrokeColor={polygonStrokeColor}
          polygonLabel={polygonLabel}
          polygonCapCurvatureResolution={3}
          polygonsTransitionDuration={250}
          onPolygonHover={handleHover}
          onPolygonClick={handleClick}
          enablePointerInteraction
          onGlobeReady={() => setGlobeReady(true)}
        />
      )}

      {/* Indikator pemuatan */}
      {(status === "loading" || !globeReady) && status !== "error" ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-night-950/30">
          <div
            className="flex flex-col items-center gap-3 text-center"
            role="status"
            aria-live="polite"
          >
            <div className="relative grid size-16 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-cyan-400/10" />
              <span className="absolute inset-2 rounded-full border border-cyan-300/30" />
              <Loader2
                aria-hidden="true"
                className="size-6 animate-spin text-cyan-300"
              />
            </div>
            <p className="text-sm font-medium text-slate-200">
              Menyiapkan globe…
            </p>
            <p className="max-w-[16rem] text-xs leading-relaxed text-slate-400">
              Memuat tekstur bumi dan batas wilayah.
            </p>
          </div>
        </div>
      ) : null}

      {status === "error" ? (
        <p
          role="alert"
          className="absolute left-4 top-4 max-w-xs rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200 backdrop-blur-md"
        >
          Batas negara gagal dimuat. Globe tetap bisa diputar; pilih negara lewat
          pencarian atau daftar.
        </p>
      ) : null}

      {/* Petunjuk interaksi */}
      <p className="pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 rounded-full border border-white/10 bg-night-950/70 px-4 py-1.5 text-[11px] text-slate-400 backdrop-blur-md md:block">
        Seret untuk memutar · gulir untuk zoom · klik negara untuk detail
      </p>

      {/* Tombol kontrol rotasi */}
      <button
        type="button"
        onClick={() => setAutoRotate((value) => !value)}
        aria-pressed={autoRotate}
        className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-night-950/70 px-3 py-1.5 text-[11px] font-medium text-slate-300 backdrop-blur-md transition-colors hover:border-cyan-300/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
      >
        <span
          aria-hidden="true"
          className={`size-1.5 rounded-full ${
            autoRotate ? "bg-emerald-400" : "bg-slate-500"
          }`}
        />
        {autoRotate ? "Rotasi aktif" : "Rotasi berhenti"}
      </button>

      <div className="sr-only" aria-live="polite">
        {hoveredIso
          ? `Menyorot ${countryByCode.get(hoveredIso)?.name.common ?? "wilayah"}`
          : ""}
      </div>
    </div>
  );
}
