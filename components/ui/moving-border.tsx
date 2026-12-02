"use client";

import Link from "next/link";
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

type MovingBorderProps = {
  children: React.ReactNode;
  duration?: number;
  borderRadius?: string;
  className?: string;
  containerClassName?: string;
  /** Ukuran sorotan yang berputar di sepanjang border. */
  glowClassName?: string;
};

/**
 * Aceternity UI — Moving Border.
 * Sorotan kecil berjalan mengelilingi tepi tombol.
 */
export function MovingBorder({
  children,
  duration = 4000,
  borderRadius = "1.75rem",
  className,
  containerClassName,
  glowClassName,
}: MovingBorderProps) {
  const pathRef = useRef<SVGRectElement>(null);
  const progress = useMotionValue(0);

  useAnimationFrame((time) => {
    const rect = pathRef.current;
    if (!rect) return;
    const length = rect.getTotalLength();
    if (!length) return;
    progress.set(((time % duration) / duration) * length);
  });

  const x = useTransform(progress, (value) => {
    const point = pathRef.current?.getPointAtLength(value);
    return point?.x ?? 0;
  });
  const y = useTransform(progress, (value) => {
    const point = pathRef.current?.getPointAtLength(value);
    return point?.y ?? 0;
  });
  const transform = useMotionTemplate`translateX(${x}px) translateY(${y}px) translateX(-50%) translateY(-50%)`;

  return (
    <div
      className={cn(
        "relative h-14 w-auto overflow-hidden bg-transparent p-[2px]",
        containerClassName,
      )}
      style={{ borderRadius }}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <rect
          ref={pathRef}
          width="100%"
          height="100%"
          rx={parseFloat(borderRadius) || 28}
          fill="none"
          stroke="transparent"
        />
      </svg>
      <span
        className={cn(
          "pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(34,211,238,0.65),rgba(129,140,248,0.35),rgba(34,211,238,0.65))]",
          className,
        )}
        style={{ borderRadius }}
      />
      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center bg-night-950",
          className,
        )}
        style={{ borderRadius }}
      >
        {children}
      </div>
      <motion.div
        className={cn(
          "pointer-events-none absolute left-0 top-0 h-12 w-12",
          glowClassName,
        )}
        style={{ transform }}
      >
        <div className="h-full w-full rounded-full bg-[radial-gradient(closest-side,rgba(34,211,238,0.95),rgba(34,211,238,0))]" />
      </motion.div>
    </div>
  );
}

type MovingBorderButtonProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  ariaLabel?: string;
};

/** Tombol tautan dengan border animasi, siap dipakai sebagai CTA. */
export function MovingBorderButton({
  href,
  children,
  className,
  containerClassName,
  ariaLabel,
}: MovingBorderButtonProps) {
  return (
    <MovingBorder
      containerClassName={cn("w-full sm:w-auto", containerClassName)}
      className="bg-transparent"
    >
      <Link
        href={href}
        aria-label={ariaLabel}
        className={cn(
          "group relative flex h-full w-full items-center justify-center gap-2 rounded-[calc(1.75rem-2px)] bg-gradient-to-b from-cyan-500/20 to-indigo-500/10 px-8 text-sm font-semibold text-cyan-50 transition-colors hover:from-cyan-500/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 sm:w-auto",
          className,
        )}
      >
        {children}
      </Link>
    </MovingBorder>
  );
}
