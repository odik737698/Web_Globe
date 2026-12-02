"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { HoverEffect } from "@/components/ui/hover-effect";
import type { Country } from "@/types/country";
import { cn, formatNumber } from "@/lib/utils";

type Props = {
  countries: Country[];
  selectedCode?: string | null;
  onSelect: (code: string) => void;
};

const PAGE_SIZE = 24;

/** Grid kartu negara dengan efek hover Aceternity. */
export default function CountryGrid({
  countries,
  selectedCode,
  onSelect,
}: Props) {
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Kembali ke halaman pertama ketika hasil filter berubah.
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [countries]);

  const items = useMemo(
    () =>
      countries.slice(0, visible).map((country) => ({
        key: country.code,
        node: (
          <button
            type="button"
            onClick={() => onSelect(country.code)}
            aria-label={`Pilih ${country.name.common} di globe`}
            className={cn(
              "flex h-full w-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-left transition-colors hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70",
              country.code === selectedCode &&
                "border-cyan-300/50 bg-cyan-400/[0.08]",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="relative h-8 w-12 shrink-0 overflow-hidden rounded-[4px] ring-1 ring-white/15">
                <Image
                  src={country.flags.png}
                  alt={country.flags.alt || `Bendera ${country.name.common}`}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-3.5 text-slate-500 transition-colors group-hover:text-cyan-300"
              />
            </div>
            <span className="mt-3 line-clamp-2 text-sm font-medium leading-snug text-white">
              {country.name.common}
            </span>
            <span className="mt-0.5 truncate text-[11px] text-slate-400">
              {country.capital[0] ?? country.region}
            </span>
            <span className="mt-3 flex items-center justify-between border-t border-white/5 pt-2 text-[10px] text-slate-500">
              <span>{formatNumber(country.population)} jiwa</span>
              <span className="font-mono">{country.code}</span>
            </span>
          </button>
        ),
      })),
    [countries, onSelect, selectedCode, visible],
  );

  if (countries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
        <p className="text-sm font-medium text-slate-200">
          Tidak ada negara pada filter ini
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Coba hapus kata kunci atau pilih benua lain.
        </p>
      </div>
    );
  }

  return (
    <div>
      <HoverEffect
        items={items}
        className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
      />

      {visible < countries.length ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((count) => count + PAGE_SIZE)}
            className="rounded-full border border-white/15 px-5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-300/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          >
            Muat lebih banyak ({countries.length - visible} lagi)
          </button>
        </div>
      ) : null}
    </div>
  );
}
