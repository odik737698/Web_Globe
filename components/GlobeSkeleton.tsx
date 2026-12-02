import { Loader2 } from "lucide-react";

/** Placeholder sederhana selama globe WebGL dimuat. */
export default function GlobeSkeleton() {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      role="status"
      aria-live="polite"
    >
      <div className="absolute inset-0 space-stars opacity-40" />
      <div className="relative flex flex-col items-center gap-5">
        <div className="relative grid size-40 place-items-center sm:size-56">
          <span className="absolute inset-0 rounded-full bg-cyan-500/10 blur-2xl" />
          <span className="absolute inset-0 animate-pulse rounded-full border border-cyan-400/20" />
          <span className="absolute inset-6 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(34,211,238,0.25),rgba(15,23,42,0.9))] ring-1 ring-inset ring-white/10" />
          <Loader2
            aria-hidden="true"
            className="relative size-6 animate-spin text-cyan-300"
          />
        </div>
        <p className="text-sm font-medium text-slate-300">Menyiapkan globe…</p>
      </div>
    </div>
  );
}
