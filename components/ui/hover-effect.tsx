"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Item = {
  key: string;
  node: React.ReactNode;
};

type Props = {
  items: Item[];
  className?: string;
};

/**
 * Aceternity UI — Hover Effect.
 * Sorotan gradien berpindah antar kartu saat kursor/fokus berpindah.
 */
export function HoverEffect({ items, className }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className={cn("grid gap-3", className)}>
      {items.map((item) => (
        <div
          key={item.key}
          className="group relative"
          onMouseEnter={() => setHovered(item.key)}
          onMouseLeave={() => setHovered(null)}
          onFocus={() => setHovered(item.key)}
          onBlur={() => setHovered(null)}
        >
          <AnimatePresence>
            {hovered === item.key && (
              <motion.span
                aria-hidden="true"
                layoutId="country-hover-effect"
                className="pointer-events-none absolute -inset-px rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/15 via-indigo-500/10 to-transparent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            )}
          </AnimatePresence>
          <div className="relative z-10 h-full">{item.node}</div>
        </div>
      ))}
    </div>
  );
}
