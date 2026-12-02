import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Globe2,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { FloatingNav } from "@/components/ui/floating-navbar";
import { MovingBorderButton } from "@/components/ui/moving-border";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { getCountries } from "@/lib/countries";
import { formatNumber } from "@/lib/utils";

// Halaman statis dengan revalidasi harian; data diambil di server.
export const revalidate = 86_400;

const FEATURES = [
  {
    icon: Globe2,
    title: "Globe 3D interaktif",
    description:
      "Putar, zoom, dan klik langsung pada poligon negara asli dari data Natural Earth.",
  },
  {
    icon: Search,
    title: "Pencarian instan",
    description:
      "Cari berdasarkan nama Indonesia, nama resmi, atau kode ISO dengan fuzzy search.",
  },
  {
    icon: Layers,
    title: "Data lengkap",
    description:
      "Ibu kota, populasi, kepadatan, bahasa, mata uang, zona waktu, hingga lambang negara.",
  },
  {
    icon: Compass,
    title: "Jelajah bertaut",
    description:
      "Lompat ke negara tetangga dengan satu klik, lalu bagikan tautan negara tersebut.",
  },
];

const SPOTLIGHT_CODES = ["IDN", "JPN", "BRA", "MAR", "ITA", "AUS"];

export default async function Home() {
  const { countries } = await getCountries();
  const spotlight = SPOTLIGHT_CODES.map((code) =>
    countries.find((country) => country.code === code),
  ).filter((country): country is NonNullable<typeof country> =>
    Boolean(country),
  );

  const continentCount = new Set(
    countries.map((country) => country.region).filter(Boolean),
  ).size;

  return (
    <main id="konten" className="relative overflow-hidden">
      <FloatingNav
        brand={
          <Link
            href="/"
            className="flex items-center gap-2 rounded-full px-2 py-1 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <span className="grid size-7 place-items-center rounded-full bg-cyan-400/15 text-cyan-300">
              <Globe2 aria-hidden="true" className="size-4" />
            </span>
            <span className="hidden sm:inline">Penampil Bumi</span>
          </Link>
        }
        navItems={[
          { name: "Fitur", link: "#fitur" },
          { name: "Negara", link: "#negara" },
          { name: "Jelajahi", link: "/explore" },
        ]}
      />

      {/* HERO */}
      <section className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-16 pt-28">
        <div className="absolute inset-0 space-stars opacity-60" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(12,74,110,0.45),transparent_55%)]" />
        <BackgroundBeams />

        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-cyan-200">
            <Sparkles aria-hidden="true" className="size-3.5" />
            Earth Explorer 3D
          </span>

          <TextGenerateEffect
            words="Jelajahi Bumi, satu negara dalam satu waktu."
            className="mt-7 text-balance text-4xl leading-[1.1] text-white sm:text-6xl lg:text-7xl"
          />

          <p className="mt-6 max-w-2xl text-pretty text-sm leading-relaxed text-slate-300 sm:text-base">
            Putar globe bumi, pilih negara mana pun, lalu telusuri ibu kota,
            populasi, bahasa, mata uang, dan negara tetangganya — semuanya
            dalam pengalaman tiga dimensi bertema luar angkasa.
          </p>

          <div className="mt-9 flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row">
            <MovingBorderButton
              href="/explore"
              ariaLabel="Mulai menjelajah globe"
              className="text-sm"
            >
              Mulai Menjelajah
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              />
            </MovingBorderButton>
            <Link
              href="#fitur"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-6 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-300/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            >
              Kenali fiturnya
            </Link>
          </div>

          {/* Statistik ringkas */}
          <dl className="mt-14 grid w-full max-w-2xl grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-night-900/40 py-5 backdrop-blur-sm">
            {[
              { label: "Negara", value: formatNumber(countries.length) },
              { label: "Benua", value: String(continentCount) },
              { label: "Dimensi", value: "3D" },
            ].map((stat) => (
              <div key={stat.label} className="px-2 text-center">
                <dt className="order-2 mt-1 text-[10px] uppercase tracking-wider text-slate-400 sm:text-xs">
                  {stat.label}
                </dt>
                <dd className="text-xl font-semibold text-cyan-200 sm:text-2xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-slate-500 sm:flex">
          <span>Gulir</span>
          <span className="h-10 w-px bg-gradient-to-b from-cyan-400/60 to-transparent" />
        </div>
      </section>

      {/* FITUR */}
      <section
        id="fitur"
        className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-20 sm:py-28"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-cyan-300">
            Fitur
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold text-white sm:text-4xl">
            Semua yang dibutuhkan untuk mengenal dunia
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Didukung REST Countries dan batas wilayah Natural Earth, disajikan
            lewat globe WebGL yang ringan di perangkat mobile maupun desktop.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="group relative rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-5 transition-colors hover:border-cyan-400/30"
            >
              <div className="grid size-10 place-items-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                <feature.icon aria-hidden="true" className="size-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* NEGARA PILIHAN */}
      <section
        id="negara"
        className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-5 pb-20 sm:pb-28"
      >
        <div className="rounded-3xl border border-white/10 bg-night-900/60 p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-cyan-300">
                Sorotan
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                Mulai dari negara ikonik
              </h2>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            >
              Buka globe
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {spotlight.map((country) => (
              <li key={country.code}>
                <Link
                  href={`/explore?country=${country.code}`}
                  className="group flex h-full flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center transition-all hover:-translate-y-0.5 hover:border-cyan-300/40 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                  aria-label={`Jelajahi ${country.name.common}`}
                >
                  <span className="relative h-8 w-12 overflow-hidden rounded-[4px] ring-1 ring-white/15">
                    <Image
                      src={country.flags.png}
                      alt={country.flags.alt || `Bendera ${country.name.common}`}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </span>
                  <span className="text-xs font-medium text-slate-200 group-hover:text-white">
                    {country.name.common}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA PENUTUP */}
      <section className="relative mx-auto w-full max-w-6xl px-5 pb-24">
        <div className="relative overflow-hidden rounded-3xl border border-cyan-400/20 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.18),rgba(7,11,23,0.9))] p-8 text-center sm:p-14">
          <div className="absolute inset-0 space-stars opacity-30" />
          <div className="relative">
            <h2 className="text-balance text-2xl font-semibold text-white sm:text-3xl">
              Siap memutar dunia?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-300">
              Globe sudah menunggu. Pilih negara, atau biarkan rotasi otomatis
              membawa Anda keliling planet biru ini.
            </p>
            <div className="mt-7 flex justify-center">
              <MovingBorderButton
                href="/explore"
                ariaLabel="Buka halaman jelajah globe"
              >
                Buka Penampil Bumi
                <ArrowRight aria-hidden="true" className="size-4" />
              </MovingBorderButton>
            </div>
          </div>
        </div>

        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            Data: REST Countries &amp; Natural Earth. Dibangun dengan Next.js,
            Three.js, dan Aceternity UI.
          </p>
          <p className="font-mono text-[11px] text-slate-600">
            Penampil Bumi · {new Date().getFullYear()}
          </p>
        </footer>
      </section>
    </main>
  );
}
