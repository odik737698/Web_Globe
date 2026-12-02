"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  placeholders: string[];
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
  className?: string;
  label: string;
  expanded?: boolean;
  controls?: string;
  activeDescendant?: string;
};

/**
 * Aceternity UI — Placeholders and Vanish Input (disesuaikan).
 * Placeholder berganti otomatis dengan animasi blur; input dikontrol penuh
 * agar bisa dipakai untuk pencarian langsung dengan navigasi keyboard.
 */
export function PlaceholdersAndVanishInput({
  placeholders,
  value,
  onChange,
  onSubmit,
  onKeyDown,
  inputRef,
  className,
  label,
  expanded,
  controls,
  activeDescendant,
}: Props) {
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const fallbackRef = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? fallbackRef;

  useEffect(() => {
    if (value) return;
    const timer = window.setInterval(() => {
      setPlaceholderIndex((index) => (index + 1) % placeholders.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [placeholders.length, value]);

  return (
    <form
      role="search"
      className={cn("relative w-full", className)}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(value);
        ref.current?.focus();
      }}
    >
      <div className="rounded-full bg-[linear-gradient(110deg,rgba(34,211,238,0.6),rgba(99,102,241,0.25),rgba(34,211,238,0.6))] p-px shadow-[0_0_40px_-12px_rgba(34,211,238,0.55)]">
        <div className="flex h-12 items-center gap-2 rounded-full bg-night-900/95 px-4 transition-colors focus-within:bg-night-800/95">
          <Search aria-hidden="true" className="size-4 shrink-0 text-cyan-300" />
          <div className="relative flex-1">
            {!value && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center overflow-hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={placeholders[placeholderIndex]}
                    initial={
                      reducedMotion
                        ? false
                        : { y: 8, opacity: 0, filter: "blur(4px)" }
                    }
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={
                      reducedMotion
                        ? undefined
                        : { y: -8, opacity: 0, filter: "blur(4px)" }
                    }
                    transition={{ duration: 0.25 }}
                    className="truncate text-sm text-slate-400"
                  >
                    {placeholders[placeholderIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            )}
            <input
              ref={ref}
              type="text"
              role="combobox"
              aria-label={label}
              aria-expanded={expanded}
              aria-controls={controls}
              aria-autocomplete="list"
              aria-activedescendant={activeDescendant}
              autoComplete="off"
              spellCheck={false}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              onKeyDown={onKeyDown}
              className="relative w-full bg-transparent text-sm text-white caret-cyan-300 outline-none placeholder:text-transparent"
            />
          </div>
          {value ? (
            <button
              type="button"
              onClick={() => {
                onChange("");
                ref.current?.focus();
              }}
              aria-label="Hapus pencarian"
              className="rounded-full p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          ) : (
            <kbd className="hidden shrink-0 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 sm:block">
              /
            </kbd>
          )}
        </div>
      </div>
    </form>
  );
}
