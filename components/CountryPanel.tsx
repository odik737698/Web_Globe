"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Clock,
  Gauge,
  Languages,
  MapPin,
  Ruler,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { Tabs, type Tab } from "@/components/ui/tabs";
import type { Country } from "@/types/country";
import {
  formatArea,
  formatDensity,
  formatNumber,
} from "@/lib/utils";

type Props = {
  country: Country | null;
  countriesByCode: Map<string, Country>;
  onClose: () => void;
  onSelect: (code: string) => void;
};

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] items-start gap-3 border-b border-white/5 py-2.5 last:border-0">
      <dt className="text-xs text-slate-400">{label}</dt>
      <dd className="min-w-0 text-sm text-slate-200">{children}</dd>
    </div>
  );
}

/**
 * Panel detail negara: slide dari kanan di desktop, bottom sheet di mobile.
 */
export default function CountryPanel({
  country,
  countriesByCode,
  onClose,
  onSelect,
}: Props) {
  const isDesktop = useIsDesktop();
  const reducedMotion = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = "country-panel-title";

  // Escape menutup panel + fokus ke tombol tutup saat panel terbuka.
  useEffect(() => {
    if (!country) return;
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [country, onClose]);

  const neighbors = useMemo(() => {
    if (!country) return [];
    return country.borders
      .map((code) => countriesByCode.get(code))
      .filter((item): item is Country => Boolean(item));
  }, [countriesByCode, country]);

  const tabs = useMemo<Tab[]>(() => {
    if (!country) return [];
    const mapsUrl =
      country.maps.googleMaps ||
      `https://www.google.com/maps/search/?api=1&query=${country.latlng[0]},${country.latlng[1]}`;

    return [
      {
        id: "detail",
        label: "Detail",
        content: (
          <dl className="text-sm">
            <DetailRow label="Ibu kota">
              {country.capital.length ? country.capital.join(", ") : "—"}
            </DetailRow>
            <DetailRow label="Benua">
              {country.continents.length
                ? country.continents.join(", ")
                : country.region}
            </DetailRow>
            <DetailRow label="Subregion">
              {country.subregion !== "—" ? country.subregion : "—"}
            </DetailRow>
            <DetailRow label="Bahasa">
              {country.languages.length ? (
                <span className="inline-flex items-center gap-1.5">
                  <Languages
                    aria-hidden="true"
                    className="size-3.5 text-cyan-300/80"
                  />
                  {country.languages.join(", ")}
                </span>
              ) : (
                "—"
              )}
            </DetailRow>
            <DetailRow label="Mata uang">
              {country.currencies.length
                ? country.currencies
                    .map(
                      (currency) =>
                        `${currency.name} (${currency.code}${
                          currency.symbol ? ` ${currency.symbol}` : ""
                        })`,
                    )
                    .join(" · ")
                : "—"}
            </DetailRow>
            <DetailRow label="Kode telepon">
              <span className="font-mono">{country.callingCode}</span>
            </DetailRow>
            <DetailRow label="Domain">
              {country.tld.length ? (
                <span className="font-mono">{country.tld.join(", ")}</span>
              ) : (
                "—"
              )}
            </DetailRow>
            <DetailRow label="Status">
              {country.unMember
                ? "Anggota PBB"
                : country.independent
                  ? "Negara merdeka"
                  : "Wilayah dependen"}
            </DetailRow>
          </dl>
        ),
      },
      {
        id: "geografi",
        label: "Geografi",
        content: (
          <dl className="text-sm">
            <DetailRow label="Koordinat">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                <MapPin aria-hidden="true" className="size-3.5 text-cyan-300" />
                {country.latlng[0].toFixed(2)}°, {country.latlng[1].toFixed(2)}°
              </span>
            </DetailRow>
            <DetailRow label="Luas">
              {formatArea(country.area)}
            </DetailRow>
            <DetailRow label="Populasi">
              {formatNumber(country.population)}
            </DetailRow>
            <DetailRow label="Kepadatan">
              {formatDensity(country.density)}
            </DetailRow>
            <DetailRow label="Zona waktu">
              <span className="flex flex-wrap gap-1">
                {country.timezones.slice(0, 6).map((timezone) => (
                  <span
                    key={timezone}
                    className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[11px] text-slate-300"
                  >
                    {timezone}
                  </span>
                ))}
                {country.timezones.length > 6 ? (
                  <span className="px-1 py-0.5 text-[11px] text-slate-500">
                    +{country.timezones.length - 6}
                  </span>
                ) : null}
              </span>
            </DetailRow>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-cyan-300 px-3 py-1.5 text-xs font-semibold text-night-950 transition-colors hover:bg-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Google Maps
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
              {country.maps.openStreetMaps ? (
                <a
                  href={country.maps.openStreetMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-300/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  OpenStreetMap
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </a>
              ) : null}
            </div>

            {country.coatOfArms?.png ? (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <Image
                  src={country.coatOfArms.png}
                  alt={`Lambang negara ${country.name.common}`}
                  width={56}
                  height={56}
                  className="h-14 w-14 object-contain"
                />
                <div>
                  <p className="text-xs font-medium text-slate-200">
                    Lambang negara
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {country.name.official}
                  </p>
                </div>
              </div>
            ) : null}
          </dl>
        ),
      },
      {
        id: "tetangga",
        label: "Tetangga",
        content: neighbors.length ? (
          <div>
            <p className="text-xs leading-relaxed text-slate-400">
              {neighbors.length} negara berbatasan darat. Pilih untuk memindahkan
              globe.
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {neighbors.map((neighbor) => (
                <li key={neighbor.code}>
                  <button
                    type="button"
                    onClick={() => onSelect(neighbor.code)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-3 text-xs text-slate-200 transition-colors hover:border-cyan-300/40 hover:bg-cyan-400/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                  >
                    <span className="relative h-4 w-6 overflow-hidden rounded-[2px] ring-1 ring-white/15">
                      <Image
                        src={neighbor.flags.png}
                        alt=""
                        fill
                        sizes="24px"
                        className="object-cover"
                      />
                    </span>
                    {neighbor.name.common}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-white/10 p-4 text-xs leading-relaxed text-slate-400">
            Negara ini tidak memiliki perbatasan darat — kemungkinan negara
            kepulauan atau wilayah terisolasi.
          </p>
        ),
      },
    ];
  }, [country, neighbors, onSelect]);

  return (
    <AnimatePresence>
      {country ? (
        <motion.aside
          key="country-panel"
          role="dialog"
          aria-labelledby={titleId}
          aria-modal="false"
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, x: isDesktop ? 48 : 0, y: isDesktop ? 0 : 64 }
          }
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, x: isDesktop ? 48 : 0, y: isDesktop ? 0 : 64 }
          }
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className="fixed inset-x-0 bottom-0 z-40 flex max-h-[86dvh] flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-night-900/95 shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl md:inset-y-4 md:bottom-4 md:left-auto md:right-4 md:max-h-none md:w-[25rem] md:rounded-2xl md:shadow-[-20px_0_60px_-30px_rgba(0,0,0,0.9)]"
        >
          {/* Handle bottom sheet (mobile) */}
          <div
            aria-hidden="true"
            className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-white/20 md:hidden"
          />

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup detail negara"
            className="absolute right-3 top-3 z-20 rounded-full border border-white/15 bg-night-950/70 p-2 text-slate-200 backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <X aria-hidden="true" className="size-4" />
          </button>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {/* Banner bendera + nama */}
            <div className="relative h-28 shrink-0 overflow-hidden">
              <Image
                src={country.flags.png}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="scale-110 object-cover opacity-40 blur-sm"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night-900 via-night-900/60 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 px-5 pb-3">
                <span className="relative h-12 w-[4.5rem] shrink-0 overflow-hidden rounded-md ring-1 ring-white/25">
                  <Image
                    src={country.flags.png}
                    alt={
                      country.flags.alt || `Bendera ${country.name.common}`
                    }
                    fill
                    sizes="72px"
                    className="object-cover"
                  />
                </span>
                <div className="min-w-0 pb-0.5">
                  <h2
                    id={titleId}
                    className="truncate text-lg font-semibold leading-tight text-white"
                  >
                    {country.name.common}
                  </h2>
                  <p className="truncate text-[11px] text-slate-300">
                    {country.name.official}
                  </p>
                </div>
              </div>
            </div>

            <motion.div
              key={country.code}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-4 px-5 pb-6 pt-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-cyan-400/25 bg-cyan-400/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-cyan-200">
                  {country.code}
                </span>
                <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-slate-300">
                  {country.cca2}
                </span>
                <span className="text-[11px] text-slate-400">
                  {country.region}
                  {country.subregion !== "—" ? ` · ${country.subregion}` : ""}
                </span>
              </div>

              {country.name.id && country.name.id !== country.name.common ? (
                <p className="text-xs text-slate-400">
                  Dalam bahasa Indonesia:{" "}
                  <span className="text-slate-200">{country.name.id}</span>
                </p>
              ) : null}

              <BentoGrid>
                <BentoGridItem
                  description="Populasi"
                  title={formatNumber(country.population)}
                  icon={<Users className="size-3.5" />}
                />
                <BentoGridItem
                  description="Luas"
                  title={formatArea(country.area)}
                  icon={<Ruler className="size-3.5" />}
                />
                <BentoGridItem
                  description="Kepadatan"
                  title={formatDensity(country.density)}
                  icon={<Gauge className="size-3.5" />}
                />
                <BentoGridItem
                  description="Zona waktu"
                  title={
                    country.timezones.length
                      ? country.timezones[0].replace("UTC", "UTC ")
                      : "—"
                  }
                  icon={<Clock className="size-3.5" />}
                />
              </BentoGrid>

              <Tabs tabs={tabs} ariaLabel="Informasi negara" />

              <p className="pt-1 text-[10px] leading-relaxed text-slate-500">
                Sumber: REST Countries · Batas wilayah: Natural Earth. Tekan Esc
                untuk menutup panel.
              </p>
            </motion.div>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
