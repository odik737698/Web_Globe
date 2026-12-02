"use client";

import Fuse from "fuse.js";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { PlaceholdersAndVanishInput } from "@/components/ui/placeholders-and-vanish-input";
import {
  CONTINENTS,
  CONTINENT_LABELS,
  type Continent,
  type Country,
} from "@/types/country";
import { cn, formatNumber } from "@/lib/utils";

type Props = {
  countries: Country[];
  continent: Continent | "all";
  onContinentChange: (continent: Continent | "all") => void;
  onSelectCountry: (code: string) => void;
  className?: string;
};

const PLACEHOLDERS = [
  "Cari Indonesia, Jepang, Brasil…",
  "Coba kode ISO: IDN, JPN, BRA",
  "Cari berdasarkan nama resmi…",
  "Atau ibu kota: Jakarta, Tokyo…",
];

/** Pencarian negara (fuzzy) + filter benua. */
export default function CountrySearch({
  countries,
  continent,
  onContinentChange,
  onSelectCountry,
  className,
}: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredByContinent = useMemo(
    () =>
      continent === "all"
        ? countries
        : countries.filter((country) => country.region === continent),
    [continent, countries],
  );

  const fuse = useMemo(
    () =>
      new Fuse(filteredByContinent, {
        keys: [
          { name: "name.common", weight: 0.4 },
          { name: "name.official", weight: 0.2 },
          { name: "name.id", weight: 0.2 },
          { name: "code", weight: 0.1 },
          { name: "capital", weight: 0.1 },
        ],
        threshold: 0.38,
        ignoreLocation: true,
        minMatchCharLength: 2,
        includeScore: true,
      }),
    [filteredByContinent],
  );

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return [];
    return fuse.search(trimmed, { limit: 7 }).map((result) => result.item);
  }, [fuse, query]);

  // Tutup dropdown ketika klik di luar area pencarian.
  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Pintasan "/" untuk fokus ke pencarian.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function select(code: string) {
    onSelectCountry(code);
    setQuery("");
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (results.length === 0) return;
      setOpen(true);
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length === 0) return;
      setActiveIndex(
        (index) => (index - 1 + results.length) % results.length,
      );
    } else if (event.key === "Enter") {
      if (open && results.length > 0) {
        event.preventDefault();
        select(results[activeIndex >= 0 ? activeIndex : 0].code);
      }
    } else if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div ref={wrapperRef} className={cn("w-full", className)}>
      <div className="relative">
        <PlaceholdersAndVanishInput
          placeholders={PLACEHOLDERS}
          value={query}
          onChange={(value) => {
            setQuery(value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          onSubmit={() => {
            if (results.length > 0) select(results[0].code);
          }}
          inputRef={inputRef}
          label="Cari negara"
          expanded={open && query.trim().length >= 2}
          controls="country-search-results"
          activeDescendant={
            activeIndex >= 0 && results[activeIndex]
              ? `country-option-${results[activeIndex].code}`
              : undefined
          }
        />

        <AnimatePresence>
          {open && query.trim().length >= 2 ? (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-2xl border border-white/10 bg-night-900/97 p-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl"
            >
              {results.length > 0 ? (
                <ul
                  id="country-search-results"
                  role="listbox"
                  aria-label="Hasil pencarian negara"
                  className="max-h-80 overflow-y-auto"
                >
                  {results.map((country, index) => (
                    <li
                      key={country.code}
                      id={`country-option-${country.code}`}
                      role="option"
                      aria-selected={index === activeIndex}
                    >
                      <button
                        type="button"
                        onClick={() => select(country.code)}
                        onMouseEnter={() => setActiveIndex(index)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline-none",
                          index === activeIndex
                            ? "bg-cyan-400/10 text-white"
                            : "text-slate-200 hover:bg-white/5",
                        )}
                      >
                        <span className="relative h-6 w-9 shrink-0 overflow-hidden rounded-[3px] ring-1 ring-white/15">
                          <Image
                            src={country.flags.png}
                            alt=""
                            fill
                            sizes="36px"
                            className="object-cover"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {country.name.common}
                          </span>
                          <span className="block truncate text-[11px] text-slate-400">
                            {country.capital[0] ?? country.region} ·{" "}
                            {formatNumber(country.population)} jiwa
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-slate-500">
                          {country.code}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-4 text-center text-xs text-slate-400">
                  Tidak ada negara yang cocok dengan “{query.trim()}”.
                </p>
              )}
              <p className="border-t border-white/5 px-2.5 pb-0.5 pt-1.5 text-[10px] text-slate-500">
                ↑↓ untuk memilih · Enter untuk membuka · Esc menutup
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Filter benua */}
      <div
        role="group"
        aria-label="Filter benua"
        className="no-scrollbar mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5"
      >
        <FilterPill
          active={continent === "all"}
          onClick={() => onContinentChange("all")}
        >
          Semua
          <span className="ml-1 text-[10px] opacity-70">{countries.length}</span>
        </FilterPill>
        {CONTINENTS.map((item) => {
          const count = countries.filter(
            (country) => country.region === item,
          ).length;
          if (count === 0) return null;
          return (
            <FilterPill
              key={item}
              active={continent === item}
              onClick={() => onContinentChange(item)}
            >
              {CONTINENT_LABELS[item]}
              <span className="ml-1 text-[10px] opacity-70">{count}</span>
            </FilterPill>
          );
        })}
      </div>
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70",
        active
          ? "border-cyan-300/60 bg-cyan-300/15 text-cyan-100"
          : "border-white/10 bg-night-900/60 text-slate-300 hover:border-white/25 hover:text-white",
      )}
    >
      {children}
    </button>
  );
}
