"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Kumpulan path kurva untuk "beams" (Aceternity UI — Background Beams). */
const PATHS = [
  "M-380 -189C-380 -189 -312 216 152 343C616 470 684 875 684 875",
  "M-360 -184C-360 -184 -304 254 168 371C640 488 700 879 700 879",
  "M-320 -180C-320 -180 -270 292 190 399C650 506 720 883 720 883",
  "M-280 -170C-280 -170 -220 330 214 427C648 524 742 889 742 889",
  "M-220 -150C-220 -150 -150 370 240 460C630 550 760 900 760 900",
  "M-160 -120C-160 -120 -80 410 270 493C620 576 780 920 780 920",
  "M-100 -90C-100 -90 -10 450 300 526C610 602 800 940 800 940",
  "M-40 -60C-40 -60 60 490 330 559C600 628 820 960 820 960",
  "M20 -30C20 -30 130 530 360 592C590 654 840 980 840 980",
  "M80 0C80 0 200 570 390 625C580 680 860 1000 860 1000",
];

type Props = {
  className?: string;
  /** Warna gradien garis (hex). */
  color?: string;
};

/**
 * Aceternity UI — Background Beams.
 * Garis cahaya melengkung yang bergerak pelan di belakang konten hero.
 */
export function BackgroundBeams({ className, color = "#22d3ee" }: Props) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
    >
      {/* Cahaya ambient di belakang judul */}
      <div className="absolute left-1/2 top-0 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[140px]" />
      <div className="absolute bottom-0 right-0 h-[28rem] w-[28rem] translate-x-1/3 rounded-full bg-indigo-600/10 blur-[120px]" />

      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 900 1000"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="beam-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0" />
            <stop offset="35%" stopColor={color} stopOpacity="0.55" />
            <stop offset="65%" stopColor="#818cf8" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="beam-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="450" cy="120" rx="420" ry="260" fill="url(#beam-glow)" />

        {PATHS.map((path, index) => (
          <motion.path
            key={path}
            d={path}
            stroke={`url(#beam-gradient)`}
            strokeWidth={index % 3 === 0 ? 1.2 : 0.7}
            initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
            animate={
              reducedMotion
                ? { pathLength: 1, opacity: 0.5 }
                : {
                    pathLength: [0, 1, 1],
                    opacity: [0, 0.8, 0],
                    x: [0, 12, 0],
                  }
            }
            transition={
              reducedMotion
                ? undefined
                : {
                    duration: 9 + (index % 5) * 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: index * 0.7,
                  }
            }
          />
        ))}
      </svg>

      {/* Fade ke bawah agar menyatu dengan konten berikutnya */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night-950 to-transparent" />
    </div>
  );
}
