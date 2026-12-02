import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Penampil Bumi — Jelajahi Dunia dalam 3D",
    template: "%s · Penampil Bumi",
  },
  description:
    "Putar globe 3D, pilih negara mana pun, dan telusuri ibu kota, populasi, bahasa, mata uang, serta negara tetangganya.",
  keywords: ["globe 3d", "negara", "peta dunia", "earth explorer"],
};

export const viewport: Viewport = {
  themeColor: "#04060e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-dvh bg-night-950 text-slate-200 antialiased`}
      >
        <a
          href="#konten"
          className="sr-only z-[100] rounded-md bg-cyan-300 px-4 py-2 text-night-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Lompat ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
