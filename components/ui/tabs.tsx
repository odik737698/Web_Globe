"use client";

import { motion } from "framer-motion";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type Tab = {
  id: string;
  label: string;
  content: React.ReactNode;
};

type Props = {
  tabs: Tab[];
  ariaLabel: string;
  className?: string;
};

/** Aceternity-style animated tabs dengan navigasi keyboard. */
export function Tabs({ tabs, ariaLabel, className }: Props) {
  const [active, setActive] = useState(tabs[0]?.id);
  const baseId = useId();
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const activeTab = tabs.find((tab) => tab.id === active) ?? tabs[0];

  function handleKeyDown(event: React.KeyboardEvent, index: number) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    setActive(tabs[nextIndex].id);
    buttonsRef.current[nextIndex]?.focus();
  }

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-white/10 bg-white/[0.03] p-1"
      >
        {tabs.map((tab, index) => {
          const selected = tab.id === activeTab?.id;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                buttonsRef.current[index] = node;
              }}
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                "relative flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 sm:text-sm",
                selected ? "text-night-950" : "text-slate-300 hover:text-white",
              )}
            >
              {selected && (
                <motion.span
                  layoutId={`tabs-active-${baseId}`}
                  className="absolute inset-0 rounded-full bg-cyan-300"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab ? (
        <div
          key={activeTab.id}
          role="tabpanel"
          id={`${baseId}-panel-${activeTab.id}`}
          aria-labelledby={`${baseId}-tab-${activeTab.id}`}
          tabIndex={0}
          className="mt-4 focus-visible:outline-none"
        >
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab.content}
          </motion.div>
        </div>
      ) : null}
    </div>
  );
}
