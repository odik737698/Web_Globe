"use client";

import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type NavItem = {
  name: string;
  link: string;
  /** Tandai tautan yang sedang aktif. */
  active?: boolean;
};

type Props = {
  navItems: NavItem[];
  brand?: React.ReactNode;
  className?: string;
};

/**
 * Aceternity UI — Floating Navbar.
 * Sembunyi saat menggulir ke bawah, muncul kembali saat ke atas.
 */
export function FloatingNav({ navItems, brand, className }: Props) {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const diff = latest - lastY.current;
    if (latest < 80) {
      setVisible(true);
    } else if (diff > 8) {
      setVisible(false);
    } else if (diff < -8) {
      setVisible(true);
    }
    lastY.current = latest;
  });

  return (
    <AnimatePresence mode="wait">
      {visible && (
        <motion.nav
          aria-label="Navigasi utama"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.25 }}
          className={cn(
            "fixed inset-x-0 top-4 z-50 mx-auto flex w-[calc(100%-1.5rem)] max-w-3xl items-center justify-between gap-2 rounded-full border border-white/10 bg-night-900/70 px-4 py-2 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.8)] backdrop-blur-xl",
            className,
          )}
        >
          {brand}
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.link}>
                <Link
                  href={item.link}
                  className={cn(
                    "relative inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 sm:px-4 sm:text-sm",
                    item.active && "text-cyan-300",
                  )}
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
