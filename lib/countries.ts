import fallbackData from "@/data/countries-fallback.json";
import type { Country } from "@/types/country";

/**
 * REST Countries v3.1 dinonaktifkan (Desember 2026) dan v5 memerlukan API key.
 * Aplikasi tetap mencoba endpoint v3.1 lebih dulu (sesuai spesifikasi), lalu
 * memakai snapshot lokal `data/countries-fallback.json` agar selalu bisa jalan.
 */
const REST_COUNTRIES_URL =
  "https://restcountries.com/v3.1/all?fields=name,cca2,cca3,capital,region,subregion,population,area,languages,currencies,timezones,idd,tld,borders,latlng,maps,flags,coatOfArms,translations,independent,unMember,continents";

type RawCountry = {
  name?: { common?: string; official?: string };
  cca2?: string;
  cca3?: string;
  capital?: string[];
  region?: string;
  subregion?: string;
  continents?: string[];
  population?: number;
  area?: number;
  languages?: Record<string, string>;
  currencies?: Record<string, { name?: string; symbol?: string }>;
  timezones?: string[];
  idd?: { root?: string; suffixes?: string[] };
  tld?: string[];
  borders?: string[];
  latlng?: number[];
  maps?: { googleMaps?: string; openStreetMaps?: string };
  flags?: { png?: string; svg?: string; alt?: string };
  coatOfArms?: { png?: string; svg?: string };
  translations?: Record<string, { official?: string; common?: string }>;
  independent?: boolean;
  unMember?: boolean;
};

function buildCallingCode(idd?: { root?: string; suffixes?: string[] }) {
  if (!idd?.root) return "—";
  // Suffix hanya dipakai bila tunggal; nomor negara besar punya banyak suffix.
  const suffix = idd.suffixes?.length === 1 ? idd.suffixes[0] : "";
  return `${idd.root}${suffix}`;
}

/** Normalisasi respons mentah menjadi bentuk yang stabil untuk UI. */
function normalizeCountry(raw: RawCountry): Country | null {
  if (!raw.cca3 || !raw.cca2 || !raw.name?.common) return null;

  const population = raw.population ?? 0;
  const area = raw.area ?? 0;
  const png =
    raw.flags?.png ?? `https://flagcdn.com/w320/${raw.cca2.toLowerCase()}.png`;

  return {
    code: raw.cca3,
    cca2: raw.cca2,
    name: {
      common: raw.name.common,
      official: raw.name.official ?? raw.name.common,
      id: raw.translations?.id?.common,
    },
    capital: raw.capital ?? [],
    region: raw.region ?? "—",
    subregion: raw.subregion ?? "—",
    continents: raw.continents ?? (raw.region ? [raw.region] : []),
    population,
    area,
    density: area > 0 ? population / area : 0,
    languages: Object.values(raw.languages ?? {}).sort((a, b) =>
      a.localeCompare(b),
    ),
    currencies: Object.entries(raw.currencies ?? {}).map(([code, value]) => ({
      code,
      name: value.name ?? code,
      symbol: value.symbol ?? "",
    })),
    timezones: raw.timezones ?? [],
    callingCode: buildCallingCode(raw.idd),
    tld: raw.tld ?? [],
    borders: raw.borders ?? [],
    latlng: [
      typeof raw.latlng?.[0] === "number" ? raw.latlng[0] : 0,
      typeof raw.latlng?.[1] === "number" ? raw.latlng[1] : 0,
    ],
    maps: {
      googleMaps: raw.maps?.googleMaps ?? "",
      openStreetMaps: raw.maps?.openStreetMaps ?? "",
    },
    flags: { png, svg: raw.flags?.svg ?? png, alt: raw.flags?.alt ?? "" },
    coatOfArms: raw.coatOfArms,
    independent: raw.independent ?? false,
    unMember: raw.unMember ?? false,
  };
}

function normalizeAll(raw: RawCountry[]): Country[] {
  const seen = new Set<string>();
  return raw
    .map(normalizeCountry)
    .filter((country): country is Country => {
      if (!country || seen.has(country.code)) return false;
      seen.add(country.code);
      return true;
    })
    .sort((a, b) => a.name.common.localeCompare(b.name.common));
}

export type CountryData = {
  countries: Country[];
  /** "live" jika REST Countries berhasil, "fallback" jika memakai snapshot lokal. */
  source: "live" | "fallback";
};

/** Diambil di server, di-cache 24 jam, dengan fallback lokal. */
export async function getCountries(): Promise<CountryData> {
  try {
    const res = await fetch(REST_COUNTRIES_URL, {
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) throw new Error(`REST Countries ${res.status}`);

    const json: unknown = await res.json();
    if (!Array.isArray(json) || json.length < 100) {
      throw new Error("Respons REST Countries tidak valid");
    }

    return { countries: normalizeAll(json as RawCountry[]), source: "live" };
  } catch {
    return {
      // Snapshot JSON memiliki tipe literal yang sangat spesifik; longgarkan di sini.
      countries: normalizeAll(fallbackData as unknown as RawCountry[]),
      source: "fallback",
    };
  }
}

/** Dipakai bila hanya butuh satu negara (mis. metadata halaman). */
export async function getCountry(code: string) {
  const { countries } = await getCountries();
  return countries.find((country) => country.code === code.toUpperCase());
}
