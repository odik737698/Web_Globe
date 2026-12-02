/** Tipe data negara yang sudah dinormalisasi dari REST Countries. */
export type Country = {
  /** Kode ISO alpha-3, dipakai sebagai kunci utama (mis. "IDN"). */
  code: string;
  cca2: string;
  name: {
    common: string;
    official: string;
    /** Nama umum dalam bahasa Indonesia bila tersedia. */
    id?: string;
  };
  capital: string[];
  region: string;
  subregion: string;
  continents: string[];
  population: number;
  area: number;
  /** Populasi per km². */
  density: number;
  languages: string[];
  currencies: { code: string; name: string; symbol: string }[];
  timezones: string[];
  callingCode: string;
  tld: string[];
  borders: string[];
  latlng: [number, number];
  maps: { googleMaps: string; openStreetMaps: string };
  flags: { png: string; svg: string; alt: string };
  coatOfArms?: { png?: string; svg?: string };
  independent: boolean;
  unMember: boolean;
};

/** Benua yang dipakai untuk filter (mengikuti field `region` REST Countries). */
export const CONTINENTS = [
  "Africa",
  "Americas",
  "Asia",
  "Europe",
  "Oceania",
  "Antarctic",
] as const;

export type Continent = (typeof CONTINENTS)[number];

export const CONTINENT_LABELS: Record<Continent, string> = {
  Africa: "Afrika",
  Americas: "Amerika",
  Asia: "Asia",
  Europe: "Eropa",
  Oceania: "Oseania",
  Antarctic: "Antartika",
};

/** Bentuk minimal fitur GeoJSON yang dibutuhkan react-globe.gl. */
export type CountryFeature = {
  type: "Feature";
  properties: {
    iso3?: string;
    name: string;
    admin: string;
  };
  geometry: {
    type: string;
    coordinates: unknown;
  };
  bbox?: number[];
};
