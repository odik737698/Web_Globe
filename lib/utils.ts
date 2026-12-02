import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Menggabungkan class Tailwind tanpa duplikasi. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const numberFormatter = new Intl.NumberFormat("id-ID");

export function formatNumber(value: number) {
  if (!Number.isFinite(value) || value <= 0) return "—";
  return numberFormatter.format(Math.round(value));
}

export function formatArea(value: number) {
  if (!Number.isFinite(value) || value <= 0) return "—";
  return `${numberFormatter.format(Math.round(value))} km²`;
}

export function formatDensity(value: number) {
  if (!Number.isFinite(value) || value <= 0) return "—";
  return `${numberFormatter.format(Math.round(value))} jiwa/km²`;
}

/** Mengamankan teks sebelum dimasukkan ke tooltip HTML globe. */
export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
