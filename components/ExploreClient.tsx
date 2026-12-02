"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Database, Globe2, LayoutGrid } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import CountryPanel from "@/components/CountryPanel";
import CountrySearch from "@/components/CountrySearch";
import CountryGrid from "@/components/CountryGrid";
import GlobeSkeleton from "@/components/GlobeSkeleton";
import { AnimatedModal } from "@/components/ui/animated-modal";
import type { Continent, Country } from "@/types/country";

// Globe WebGL dimuat hanya di browser.
const GlobeViewer = dynamic(() => import("@/components/GlobeViewer"), {
  ssr: false,
  loading: () => <GlobeSkeleton />,
});

type Props = {
  countries: Country[];
  source: "live" | "fallback";
};

export default function ExploreClient({ countries, source }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [continent, setContinent] = useState<Continent | "all">("all");
  const [listOpen, setListOpen] = useState(false);

  const countriesByCode = useMemo(
    () => new Map(countries.map((country) => [country.code, country])),
    [countries],
  );

  const selectedCountry = selectedCode
    ? countriesByCode.get(selectedCode) ?? null
    : null;

  const filteredCountries = useMemo(
    () =>
      continent === "all"
        ? countries
        : countries.filter((country) => country.region === continent),
    [continent, countries],
  );

  // Sinkronkan URL -> state (mis. tombol back/forward atau tautan dibagikan).
  const countryParam = searchParams.get("country");
  useEffect(() => {
    const code = countryParam?.toUpperCase() ?? null;
    const valid = code && countriesByCode.has(code) ? code : null;
    setSelectedCode((current) => (current === valid ? current : valid));
  }, [countryParam, countriesByCode]);

  const handleSelect = useCallback(
    (code: string) => {
      setSelectedCode(code);
      setListOpen(false);
      router.replace(`/explore?country=${code}`, { scroll: false });
    },
    [router],
  );

  const handleClose = useCallback(() => {
    setSelectedCode(null);
    router.replace("/explore", { scroll: false });
  }, [router]);

  return (
    <main
      id="konten"
      className="relative h-[100dvh] w-full overflow-hidden bg-night-950"
    >
      {/* Latar luar angkasa */}
      <div className="absolute inset-0 space-stars opacity-50" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,47,73,0.35),transparent_65%)]" />

      {/* Globe */}
      <div className="absolute inset-0">
        <GlobeViewer
          countries={countries}
          selectedCode={selectedCode}
          onSelect={handleSelect}
        />
      </div>

      {/* Header: brand + pencarian */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 p-3 sm:p-4">
        <div className="pointer-events-auto mx-auto flex w-full max-w-6xl flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-night-950/70 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-cyan-300/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
              aria-label="Kembali ke beranda Penampil Bumi"
            >
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              <span className="grid size-5 place-items-center rounded-full bg-cyan-400/15 text-cyan-300">
                <Globe2 aria-hidden="true" className="size-3" />
              </span>
              <span className="hidden sm:inline">Penampil Bumi</span>
            </Link>

            <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-night-950/60 px-3 py-1 text-[10px] uppercase tracking-wider text-slate-400 backdrop-blur-md md:inline-flex">
              Globe 3D · Klik negara
            </span>
          </div>

          <div className="flex justify-center">
            <CountrySearch
              countries={countries}
              continent={continent}
              onContinentChange={setContinent}
              onSelectCountry={handleSelect}
              className="max-w-xl"
            />
          </div>
        </div>
      </div>

      {/* Kontrol bawah kiri */}
      <div className="absolute bottom-3 left-3 z-30 flex items-center gap-2 sm:bottom-4 sm:left-4">
        <button
          type="button"
          onClick={() => setListOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-night-950/75 px-3.5 py-2 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-cyan-300/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        >
          <LayoutGrid aria-hidden="true" className="size-3.5 text-cyan-300" />
          Daftar negara
        </button>

        <span
          className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-night-950/60 px-2.5 py-2 text-[10px] text-slate-400 backdrop-blur-md sm:inline-flex"
          title={
            source === "live"
              ? "Data diambil langsung dari REST Countries"
              : "REST Countries v3.1 tidak tersedia; memakai snapshot lokal"
          }
        >
          <Database aria-hidden="true" className="size-3" />
          {source === "live" ? "Data live" : "Snapshot lokal"}
        </span>
      </div>

      {/* Panel detail */}
      <CountryPanel
        country={selectedCountry}
        countriesByCode={countriesByCode}
        onClose={handleClose}
        onSelect={handleSelect}
      />

      {/* Dialog daftar negara */}
      <AnimatedModal
        open={listOpen}
        onClose={() => setListOpen(false)}
        title="Daftar negara"
        description={`${filteredCountries.length} negara${
          continent === "all" ? "" : ` di ${continent}`
        } · klik kartu untuk fokus ke globe`}
      >
        <CountryGrid
          countries={filteredCountries}
          selectedCode={selectedCode}
          onSelect={handleSelect}
        />
      </AnimatedModal>
    </main>
  );
}
